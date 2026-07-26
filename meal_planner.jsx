import React, { useState, useMemo } from "react";
import { Plus, Minus, Check, X, ChevronRight, Flame, Beef, Wheat, Droplet, Leaf, ShoppingBasket, CalendarDays, BookOpen, Search, Users } from "lucide-react";

// ---------- Recipe data ----------
// servings = how many people the recipe as written feeds.
// calories/protein/carbs/fat are PER SERVING (fixed reference values).
// ingredient amounts are for the base `servings` count, and scale from there.
const RECIPES = [
  {
    id: "r1", name: "Lemon Herb Chicken & Quinoa", tag: "High Protein", servings: 2,
    calories: 480, protein: 42, carbs: 38, fat: 16, fiber: 6, time: "25 min",
    ingredients: [
      { name: "Chicken breast", amount: 2, unit: null, cat: "Protein" },
      { name: "Quinoa", amount: 1, unit: "cup", cat: "Pantry" },
      { name: "Lemon", amount: 1, unit: null, cat: "Produce" },
      { name: "Garlic clove", amount: 3, unit: null, cat: "Produce" },
      { name: "Olive oil", amount: 2, unit: "tbsp", cat: "Pantry" },
      { name: "Baby spinach", amount: 2, unit: "cup", cat: "Produce" },
    ],
  },
  {
    id: "r2", name: "Seared Salmon, Sweet Potato Mash", tag: "Omega-3", servings: 2,
    calories: 520, protein: 38, carbs: 34, fat: 22, fiber: 5, time: "30 min",
    ingredients: [
      { name: "Salmon fillet", amount: 2, unit: null, cat: "Protein" },
      { name: "Sweet potato", amount: 2, unit: null, cat: "Produce" },
      { name: "Butter", amount: 1, unit: "tbsp", cat: "Dairy" },
      { name: "Broccolini", amount: 1, unit: "bunch", cat: "Produce" },
      { name: "Lemon", amount: 1, unit: null, cat: "Produce" },
    ],
  },
  {
    id: "r3", name: "Black Bean & Sweetcorn Bowl", tag: "Vegetarian", servings: 3,
    calories: 410, protein: 18, carbs: 62, fat: 11, fiber: 14, time: "20 min",
    ingredients: [
      { name: "Black beans", amount: 1, unit: "can", cat: "Pantry" },
      { name: "Sweetcorn", amount: 1, unit: "cup", cat: "Produce" },
      { name: "Brown rice", amount: 1, unit: "cup", cat: "Pantry" },
      { name: "Avocado", amount: 1, unit: null, cat: "Produce" },
      { name: "Lime", amount: 1, unit: null, cat: "Produce" },
      { name: "Cilantro", amount: 1, unit: "bunch", cat: "Produce" },
    ],
  },
  {
    id: "r4", name: "Turkey Chili", tag: "High Protein", servings: 4,
    calories: 390, protein: 36, carbs: 30, fat: 12, fiber: 11, time: "40 min",
    ingredients: [
      { name: "Ground turkey", amount: 1, unit: "lb", cat: "Protein" },
      { name: "Kidney beans", amount: 1, unit: "can", cat: "Pantry" },
      { name: "Diced tomatoes", amount: 1, unit: "can", cat: "Pantry" },
      { name: "Onion", amount: 1, unit: null, cat: "Produce" },
      { name: "Bell pepper", amount: 1, unit: null, cat: "Produce" },
      { name: "Chili powder", amount: 1, unit: "tbsp", cat: "Pantry" },
    ],
  },
  {
    id: "r5", name: "Greek Yogurt Power Bowl", tag: "Light", servings: 1,
    calories: 320, protein: 24, carbs: 40, fat: 8, fiber: 4, time: "8 min",
    ingredients: [
      { name: "Greek yogurt", amount: 1.5, unit: "cup", cat: "Dairy" },
      { name: "Blueberries", amount: 1, unit: "cup", cat: "Produce" },
      { name: "Granola", amount: 0.33, unit: "cup", cat: "Pantry" },
      { name: "Honey", amount: 1, unit: "tbsp", cat: "Pantry" },
    ],
  },
  {
    id: "r6", name: "Beef & Broccoli Stir-Fry", tag: "High Protein", servings: 3,
    calories: 460, protein: 34, carbs: 32, fat: 20, fiber: 5, time: "22 min",
    ingredients: [
      { name: "Beef sirloin", amount: 10, unit: "oz", cat: "Protein" },
      { name: "Broccoli", amount: 3, unit: "cup", cat: "Produce" },
      { name: "Soy sauce", amount: 3, unit: "tbsp", cat: "Pantry" },
      { name: "Ginger", amount: 1, unit: "inch", cat: "Produce" },
      { name: "Jasmine rice", amount: 1, unit: "cup", cat: "Pantry" },
    ],
  },
  {
    id: "r7", name: "Roasted Veg & Halloumi", tag: "Vegetarian", servings: 2,
    calories: 440, protein: 20, carbs: 36, fat: 24, fiber: 6, time: "35 min",
    ingredients: [
      { name: "Halloumi", amount: 8, unit: "oz", cat: "Dairy" },
      { name: "Zucchini", amount: 2, unit: null, cat: "Produce" },
      { name: "Red onion", amount: 1, unit: null, cat: "Produce" },
      { name: "Cherry tomatoes", amount: 1, unit: "cup", cat: "Produce" },
      { name: "Olive oil", amount: 2, unit: "tbsp", cat: "Pantry" },
    ],
  },
  {
    id: "r8", name: "Shrimp & Zoodle Scampi", tag: "Low Carb", servings: 2,
    calories: 340, protein: 30, carbs: 14, fat: 18, fiber: 3, time: "18 min",
    ingredients: [
      { name: "Shrimp", amount: 1, unit: "lb", cat: "Protein" },
      { name: "Zucchini noodles", amount: 3, unit: "cup", cat: "Produce" },
      { name: "Garlic clove", amount: 4, unit: null, cat: "Produce" },
      { name: "Butter", amount: 2, unit: "tbsp", cat: "Dairy" },
      { name: "Parmesan", amount: 0.25, unit: "cup", cat: "Dairy" },
    ],
  },
];

const CATEGORY_ORDER = ["Produce", "Protein", "Dairy", "Pantry"];
const FIXED_UNITS = ["tbsp", "tsp", "oz", "lb"]; // don't pluralize these

// ---------- Formatting helpers ----------
function formatQty(n) {
  const rounded = Math.round(n * 100) / 100;
  const whole = Math.floor(rounded);
  const frac = rounded - whole;
  const fracMap = [[0.25, "¼"], [0.33, "⅓"], [0.5, "½"], [0.67, "⅔"], [0.75, "¾"]];
  for (const [val, sym] of fracMap) {
    if (Math.abs(frac - val) < 0.05) return (whole > 0 ? whole + " " : "") + sym;
  }
  if (Math.abs(rounded - Math.round(rounded)) < 0.05) return String(Math.round(rounded));
  return String(Math.round(rounded * 10) / 10);
}

function pluralizeWord(word, amt) {
  if (amt === 1) return word;
  if (word.endsWith("o") || word.endsWith("ch") || word.endsWith("sh")) return word + "es";
  return word + "s";
}

function scaledAmount(item, servings, baseServings) {
  return item.amount * (servings / baseServings);
}

function formatQtyUnit(item, servings, baseServings) {
  const amt = scaledAmount(item, servings, baseServings);
  const qtyStr = formatQty(amt);
  if (item.unit) {
    const unit = FIXED_UNITS.includes(item.unit) ? item.unit : pluralizeWord(item.unit, amt);
    return `${qtyStr} ${unit}`;
  }
  return qtyStr;
}

// ---------- Small building blocks ----------
function MacroBar({ label, value, target, color, Icon }) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#6b6558", fontWeight: 600, letterSpacing: 0.3 }}>
          <Icon size={13} color={color} />
          {label}
        </div>
        <div style={{ fontSize: 12, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: "#2B2A25" }}>
          {value}<span style={{ color: "#a39d8c" }}>/{target}</span>
        </div>
      </div>
      <div style={{ height: 6, background: "#EDE7D9", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 3, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

function TagPill({ children }) {
  return (
    <span style={{
      fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase",
      color: "#3F6C51", background: "#E7EEE3", padding: "3px 8px", borderRadius: 20,
    }}>{children}</span>
  );
}

function circleBtnStyle(active) {
  return {
    width: 26, height: 26, borderRadius: "50%", border: "1px solid #DDD5C5",
    background: active ? "#3F6C51" : "#fff", color: active ? "#fff" : "#3F6C51",
    display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
  };
}

function ServingsStepper({ value, onChange, min = 1, max = 12, compact }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: compact ? 8 : 12 }}>
      <button onClick={() => onChange(Math.max(min, value - 1))} style={circleBtnStyle(false)}>
        <Minus size={12} />
      </button>
      <div style={{ minWidth: 18, textAlign: "center", fontWeight: 700, fontFamily: "ui-monospace, monospace", fontSize: compact ? 13 : 15, color: "#2B2A25" }}>
        {value}
      </div>
      <button onClick={() => onChange(Math.min(max, value + 1))} style={circleBtnStyle(false)}>
        <Plus size={12} />
      </button>
    </div>
  );
}

// ---------- Screens ----------
function PlanScreen({ plan, targets, removeFromPlan, updateServings, goToRecipes }) {
  const totals = plan.reduce((acc, p) => ({
    calories: acc.calories + p.recipe.calories,
    protein: acc.protein + p.recipe.protein,
    carbs: acc.carbs + p.recipe.carbs,
    fat: acc.fat + p.recipe.fat,
    fiber: acc.fiber + p.recipe.fiber,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });

  return (
    <div style={{ padding: "18px 18px 90px" }}>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "#a39d8c", fontWeight: 700, marginBottom: 2 }}>Thursday</div>
        <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 26, color: "#2B2A25" }}>Today's plan</div>
      </div>

      <div style={{ background: "#fff", border: "1px solid #EDE7D9", borderRadius: 14, padding: 16, marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.6, color: "#6b6558", marginBottom: 12, textTransform: "uppercase" }}>Daily totals vs. targets (per serving eaten)</div>
        <MacroBar label="Calories" value={totals.calories} target={targets.calories} color="#C98A2B" Icon={Flame} />
        <MacroBar label="Protein (g)" value={totals.protein} target={targets.protein} color="#B5482D" Icon={Beef} />
        <MacroBar label="Carbs (g)" value={totals.carbs} target={targets.carbs} color="#3F6C51" Icon={Wheat} />
        <MacroBar label="Fat (g)" value={totals.fat} target={targets.fat} color="#7A8FA6" Icon={Droplet} />
        <MacroBar label="Fiber (g)" value={totals.fiber} target={targets.fiber} color="#8C6E4A" Icon={Leaf} />
      </div>

      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.6, color: "#6b6558", marginBottom: 10, textTransform: "uppercase" }}>
        Meals selected ({plan.length})
      </div>

      {plan.length === 0 ? (
        <div style={{ textAlign: "center", padding: "36px 12px", color: "#a39d8c" }}>
          <div style={{ fontSize: 14, marginBottom: 12 }}>Nothing planned yet.</div>
          <button onClick={goToRecipes} style={{
            background: "#3F6C51", color: "#fff", border: "none", padding: "10px 18px",
            borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: "pointer",
          }}>Browse recipes</button>
        </div>
      ) : (
        plan.map((p) => (
          <div key={p.uid} style={{
            background: "#fff", border: "1px solid #EDE7D9", borderRadius: 12,
            padding: "12px 14px", marginBottom: 8,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <div style={{ fontFamily: "Georgia, serif", fontSize: 15, color: "#2B2A25", marginBottom: 2 }}>{p.recipe.name}</div>
                <div style={{ fontSize: 11.5, color: "#a39d8c", fontFamily: "ui-monospace, monospace" }}>
                  {p.recipe.calories} cal · {p.recipe.protein}g protein / serving
                </div>
              </div>
              <button onClick={() => removeFromPlan(p.uid)} style={{
                background: "#FBF3EE", border: "none", borderRadius: "50%", width: 28, height: 28,
                display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
              }}>
                <X size={14} color="#B5482D" />
              </button>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px dashed #EDE7D9", paddingTop: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#6b6558" }}>
                <Users size={13} color="#6b6558" /> Serving
              </div>
              <ServingsStepper value={p.servings} onChange={(v) => updateServings(p.uid, v)} compact />
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function RecipesScreen({ addToPlan, openDetail }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [proteinMin, setProteinMin] = useState(0);
  const [calMax, setCalMax] = useState(600);

  const filters = ["All", "High Protein", "Vegetarian", "Low Carb", "Light", "Omega-3"];

  const filtered = useMemo(() => {
    return RECIPES.filter(r =>
      (filter === "All" || r.tag === filter) &&
      r.protein >= proteinMin &&
      r.calories <= calMax &&
      r.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [filter, proteinMin, calMax, search]);

  return (
    <div style={{ padding: "18px 18px 90px" }}>
      <div style={{ fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "#a39d8c", fontWeight: 700, marginBottom: 2 }}>Browse</div>
      <div style={{ fontFamily: "Georgia, serif", fontSize: 26, color: "#2B2A25", marginBottom: 16 }}>Recipes</div>

      <div style={{ display: "flex", alignItems: "center", background: "#fff", border: "1px solid #EDE7D9", borderRadius: 10, padding: "8px 12px", marginBottom: 12, gap: 8 }}>
        <Search size={15} color="#a39d8c" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search recipes"
          style={{ border: "none", outline: "none", fontSize: 13.5, width: "100%", color: "#2B2A25", background: "transparent" }}
        />
      </div>

      <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 14, paddingBottom: 2 }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            whiteSpace: "nowrap", fontSize: 12, fontWeight: 600, border: "1px solid",
            borderColor: filter === f ? "#3F6C51" : "#EDE7D9",
            background: filter === f ? "#3F6C51" : "#fff",
            color: filter === f ? "#fff" : "#6b6558",
            padding: "6px 12px", borderRadius: 20, cursor: "pointer",
          }}>{f}</button>
        ))}
      </div>

      <div style={{ background: "#fff", border: "1px solid #EDE7D9", borderRadius: 12, padding: "12px 14px", marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b6558", marginBottom: 6 }}>
          <span>Min protein: <b style={{ color: "#2B2A25" }}>{proteinMin}g</b></span>
        </div>
        <input type="range" min="0" max="45" value={proteinMin} onChange={e => setProteinMin(+e.target.value)}
          style={{ width: "100%", accentColor: "#3F6C51", marginBottom: 10 }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b6558", marginBottom: 6 }}>
          <span>Max calories: <b style={{ color: "#2B2A25" }}>{calMax}</b></span>
        </div>
        <input type="range" min="250" max="600" value={calMax} onChange={e => setCalMax(+e.target.value)}
          style={{ width: "100%", accentColor: "#C98A2B" }} />
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", color: "#a39d8c", fontSize: 13, padding: 24 }}>No recipes match those filters.</div>
      )}

      {filtered.map(r => (
        <div key={r.id} style={{ background: "#fff", border: "1px solid #EDE7D9", borderRadius: 14, padding: 14, marginBottom: 10 }}>
          <div onClick={() => openDetail(r)} style={{ cursor: "pointer" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontFamily: "Georgia, serif", fontSize: 16.5, color: "#2B2A25", marginBottom: 4, paddingRight: 8 }}>{r.name}</div>
              <ChevronRight size={16} color="#c7c0ae" style={{ marginTop: 3, flexShrink: 0 }} />
            </div>
            <div style={{ marginBottom: 8, display: "flex", gap: 6, alignItems: "center" }}>
              <TagPill>{r.tag}</TagPill>
              <span style={{ fontSize: 11, color: "#a39d8c", display: "flex", alignItems: "center", gap: 3 }}>
                <Users size={11} /> Serves {r.servings}
              </span>
            </div>
            <div style={{ display: "flex", gap: 14, fontSize: 12, color: "#6b6558", fontFamily: "ui-monospace, monospace" }}>
              <span>{r.calories} cal</span>
              <span>{r.protein}g protein</span>
              <span>{r.time}</span>
            </div>
          </div>
          <button onClick={() => addToPlan(r, r.servings)} style={{
            marginTop: 10, width: "100%", background: "#F5F1E8", border: "1px dashed #C9BFA5",
            color: "#3F6C51", fontWeight: 700, fontSize: 12.5, padding: "8px 0", borderRadius: 10, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          }}>
            <Plus size={14} /> Add to today's plan
          </button>
        </div>
      ))}
    </div>
  );
}

function RecipeDetail({ recipe, onClose, addToPlan }) {
  const [servings, setServings] = useState(recipe ? recipe.servings : 1);

  React.useEffect(() => {
    if (recipe) setServings(recipe.servings);
  }, [recipe]);

  if (!recipe) return null;

  return (
    <div style={{
      position: "absolute", inset: 0, background: "rgba(43,42,37,0.4)", zIndex: 20,
      display: "flex", alignItems: "flex-end",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#FAF6EF", width: "100%", borderRadius: "20px 20px 0 0",
        padding: 20, maxHeight: "85%", overflowY: "auto",
      }}>
        <div style={{ width: 36, height: 4, background: "#DDD5C5", borderRadius: 2, margin: "0 auto 16px" }} />
        <div style={{ marginBottom: 4 }}><TagPill>{recipe.tag}</TagPill></div>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 22, color: "#2B2A25", margin: "8px 0 14px" }}>{recipe.name}</div>

        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          {[
            { label: "Cal", val: recipe.calories, color: "#C98A2B" },
            { label: "Protein", val: recipe.protein + "g", color: "#B5482D" },
            { label: "Carbs", val: recipe.carbs + "g", color: "#3F6C51" },
            { label: "Fat", val: recipe.fat + "g", color: "#7A8FA6" },
            { label: "Fiber", val: recipe.fiber + "g", color: "#8C6E4A" },
          ].map(m => (
            <div key={m.label} style={{ flex: 1, background: "#fff", border: "1px solid #EDE7D9", borderRadius: 10, padding: "8px 6px", textAlign: "center" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: m.color, fontFamily: "ui-monospace, monospace" }}>{m.val}</div>
              <div style={{ fontSize: 10, color: "#a39d8c", textTransform: "uppercase", letterSpacing: 0.3 }}>{m.label}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 10.5, color: "#a39d8c", textAlign: "center", marginTop: -10, marginBottom: 16 }}>values shown per serving</div>

        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          background: "#fff", border: "1px solid #EDE7D9", borderRadius: 12, padding: "10px 14px", marginBottom: 16,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#2B2A25", fontWeight: 600 }}>
            <Users size={15} color="#3F6C51" /> Servings
          </div>
          <ServingsStepper value={servings} onChange={setServings} />
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.6, color: "#6b6558", marginBottom: 8, textTransform: "uppercase" }}>
          Ingredients {servings !== recipe.servings && <span style={{ color: "#C98A2B" }}>(scaled for {servings})</span>}
        </div>
        {recipe.ingredients.map((ing, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #EDE7D9", fontSize: 13.5, color: "#2B2A25" }}>
            <span>{ing.name}</span>
            <span style={{ color: "#a39d8c", fontFamily: "ui-monospace, monospace" }}>
              {formatQtyUnit(ing, servings, recipe.servings)}
            </span>
          </div>
        ))}

        <button onClick={() => { addToPlan(recipe, servings); onClose(); }} style={{
          marginTop: 18, width: "100%", background: "#3F6C51", color: "#fff", border: "none",
          padding: "13px 0", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer",
        }}>Add to today's plan · serves {servings}</button>
      </div>
    </div>
  );
}

function ShoppingListScreen({ plan }) {
  const [checked, setChecked] = useState({});

  const grouped = useMemo(() => {
    const map = {};
    plan.forEach(p => {
      p.recipe.ingredients.forEach(ing => {
        const key = ing.name;
        const amt = scaledAmount(ing, p.servings, p.recipe.servings);
        if (!map[key]) map[key] = { name: ing.name, unit: ing.unit, cat: ing.cat, total: 0 };
        map[key].total += amt;
      });
    });
    const byCat = {};
    Object.values(map).forEach(item => {
      if (!byCat[item.cat]) byCat[item.cat] = [];
      byCat[item.cat].push(item);
    });
    return byCat;
  }, [plan]);

  const totalItems = Object.values(grouped).reduce((a, list) => a + list.length, 0);
  const checkedCount = Object.values(checked).filter(Boolean).length;
  const toggle = (key) => setChecked(c => ({ ...c, [key]: !c[key] }));

  return (
    <div style={{ padding: "18px 18px 90px" }}>
      <div style={{ fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "#a39d8c", fontWeight: 700, marginBottom: 2 }}>Consolidated from your plan</div>
      <div style={{ fontFamily: "Georgia, serif", fontSize: 26, color: "#2B2A25", marginBottom: 16 }}>Shopping list</div>

      {plan.length === 0 ? (
        <div style={{ textAlign: "center", color: "#a39d8c", fontSize: 13.5, padding: "40px 12px" }}>
          Add meals to your plan and a shopping list will build itself here.
        </div>
      ) : (
        <div style={{
          background: "#fff", border: "1px solid #DDD5C5", borderRadius: 4, padding: "20px 18px",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          boxShadow: "0 1px 0 #EDE7D9, 0 8px 20px -12px rgba(43,42,37,0.25)",
        }}>
          <div style={{ textAlign: "center", borderBottom: "1px dashed #C9BFA5", paddingBottom: 10, marginBottom: 12 }}>
            <ShoppingBasket size={18} color="#3F6C51" style={{ marginBottom: 4 }} />
            <div style={{ fontSize: 12, letterSpacing: 1, color: "#6b6558" }}>GROCERY ORDER</div>
            <div style={{ fontSize: 10.5, color: "#a39d8c" }}>{plan.length} meals · {totalItems} items</div>
          </div>

          {CATEGORY_ORDER.filter(cat => grouped[cat]).map(cat => (
            <div key={cat} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#3F6C51", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>{cat}</div>
              {grouped[cat].map((item, i) => {
                const key = cat + item.name;
                const isChecked = !!checked[key];
                const qtyStr = formatQty(item.total);
                const unitLabel = item.unit
                  ? (FIXED_UNITS.includes(item.unit) ? item.unit : pluralizeWord(item.unit, item.total))
                  : pluralizeWord(item.name, item.total);
                return (
                  <div key={i} onClick={() => toggle(key)} style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "5px 0", cursor: "pointer",
                    opacity: isChecked ? 0.4 : 1,
                  }}>
                    <div style={{
                      width: 15, height: 15, border: "1.5px solid #3F6C51", borderRadius: 3,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      background: isChecked ? "#3F6C51" : "transparent",
                    }}>
                      {isChecked && <Check size={11} color="#fff" />}
                    </div>
                    <span style={{ fontSize: 13, color: "#2B2A25", textDecoration: isChecked ? "line-through" : "none", flex: 1 }}>
                      {item.unit ? item.name : unitLabel}
                    </span>
                    <span style={{ fontSize: 11.5, color: "#a39d8c" }}>
                      {qtyStr} {item.unit ? unitLabel : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}

          <div style={{ borderTop: "1px dashed #C9BFA5", paddingTop: 10, marginTop: 6, textAlign: "center", fontSize: 10.5, color: "#a39d8c" }}>
            {checkedCount}/{totalItems} checked off
          </div>
        </div>
      )}

      {plan.length > 0 && (
        <button style={{
          marginTop: 16, width: "100%", background: "#C98A2B", color: "#fff", border: "none",
          padding: "13px 0", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer",
        }}>
          Order ingredients
        </button>
      )}
    </div>
  );
}

// ---------- App shell ----------
export default function MealPlannerApp() {
  const [tab, setTab] = useState("plan");
  const [plan, setPlan] = useState([{ uid: "seed1", recipe: RECIPES[0], servings: RECIPES[0].servings }]);
  const [detail, setDetail] = useState(null);
  const targets = { calories: 1800, protein: 130, carbs: 180, fat: 60, fiber: 30 };

  const addToPlan = (recipe, servings) => setPlan(p => [...p, { uid: `${recipe.id}-${Date.now()}`, recipe, servings }]);
  const removeFromPlan = (uid) => setPlan(p => p.filter(item => item.uid !== uid));
  const updateServings = (uid, servings) => setPlan(p => p.map(item => item.uid === uid ? { ...item, servings } : item));

  const tabs = [
    { id: "plan", label: "Plan", Icon: CalendarDays },
    { id: "recipes", label: "Recipes", Icon: BookOpen },
    { id: "shopping", label: "Shopping", Icon: ShoppingBasket },
  ];

  return (
    <div style={{ display: "flex", justifyContent: "center", background: "#EDE7D9", padding: "24px 0", fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif" }}>
      <div style={{
        width: 390, height: 780, background: "#FAF6EF", borderRadius: 44, position: "relative",
        overflow: "hidden", boxShadow: "0 30px 60px -20px rgba(43,42,37,0.35)", border: "8px solid #2B2A25",
      }}>
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 120, height: 24, background: "#2B2A25", borderRadius: "0 0 14px 14px", zIndex: 30 }} />

        <div style={{ height: "100%", overflowY: "auto", position: "relative" }}>
          <div style={{ height: 24 }} />
          {tab === "plan" && <PlanScreen plan={plan} targets={targets} removeFromPlan={removeFromPlan} updateServings={updateServings} goToRecipes={() => setTab("recipes")} />}
          {tab === "recipes" && <RecipesScreen addToPlan={addToPlan} openDetail={setDetail} />}
          {tab === "shopping" && <ShoppingListScreen plan={plan} />}
        </div>

        <RecipeDetail recipe={detail} onClose={() => setDetail(null)} addToPlan={addToPlan} />

        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, background: "rgba(250,246,239,0.92)",
          backdropFilter: "blur(10px)", borderTop: "1px solid #EDE7D9",
          display: "flex", justifyContent: "space-around", padding: "10px 0 22px",
        }}>
          {tabs.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setTab(id)} style={{
              background: "none", border: "none", display: "flex", flexDirection: "column",
              alignItems: "center", gap: 3, cursor: "pointer", color: tab === id ? "#3F6C51" : "#a39d8c",
            }}>
              <Icon size={20} strokeWidth={tab === id ? 2.4 : 1.8} />
              <span style={{ fontSize: 10, fontWeight: tab === id ? 700 : 500 }}>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
