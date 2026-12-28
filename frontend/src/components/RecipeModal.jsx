import React, { useState } from 'react';
import { ChefHat, Clock, Flame, Plus, Check, X, Search, Sparkles } from 'lucide-react';
import { RECIPES, RECIPE_IMAGE_OVERRIDES } from '../data/allRecipes';
import { useCart } from '../context/CartContext';
import confetti from 'canvas-confetti';
import { assetUrl } from '../config/runtime';

export default function RecipeModal({ isOpen, onClose }) {
  const { addToCart } = useCart();
  const [selectedRecipe, setSelectedRecipe] = useState(RECIPES[0] || null);
  const [recipeCategory, setRecipeCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedSuccess, setAddedSuccess] = useState(false);

  if (!isOpen) return null;

  // Filter recipes dynamically
  const filteredRecipes = RECIPES.filter((r) => {
    const matchesCat = recipeCategory === 'all' || r.category === recipeCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      r.title.toLowerCase().includes(q) ||
      (r.diet && r.diet.some((d) => d.toLowerCase().includes(q)));
    return matchesCat && matchesQuery;
  });

  const activeRecipe = selectedRecipe || filteredRecipes[0] || RECIPES[0];

  const getRecipeImg = (r) => {
    if (!r) return assetUrl('/image/freshmart-logo.svg');
    const src = RECIPE_IMAGE_OVERRIDES[r.id] || r.image || '/image/freshmart-logo.svg';
    return assetUrl(src);
  };

  const handleAddAllIngredients = async () => {
    if (!activeRecipe || !activeRecipe.ingredients) return;

    let catalog = [];
    try {
      const mod = await import('../data/normalizedProducts');
      catalog = mod.NORMALIZED_PRODUCTS || [];
    } catch {
      catalog = [];
    }

    const findCatalogProduct = (item) => {
      const targetNames = [item.productId, item.name]
        .filter(Boolean)
        .map((s) => String(s).trim().toLowerCase());
      let match = catalog.find((p) => {
        const bn = (p.baseName || p.name || '').trim().toLowerCase();
        return targetNames.includes(bn);
      });
      if (!match) {
        match = catalog.find((p) => {
          const bn = (p.baseName || p.name || '').trim().toLowerCase();
          return targetNames.some((t) => bn.includes(t) || t.includes(bn));
        });
      }
      return match || null;
    };

    activeRecipe.ingredients.forEach((item) => {
      const matched = findCatalogProduct(item);
      const firstVariant = matched?.variants?.[0];
      addToCart(
        matched
          ? {
              _id: firstVariant?.id || matched._id || matched.id,
              id: matched.id,
              name: matched.baseName || matched.name,
              price: firstVariant?.price ?? matched.price ?? 45,
              unit: item.qty || firstVariant?.unit || matched.unit || '/ pack',
              image: matched.imageUrl || matched.image || getRecipeImg(activeRecipe),
              category: matched.category || 'recipe-item',
            }
          : {
              _id: `rec-prod-${item.name.toLowerCase().replace(/\s+/g, '-')}`,
              name: item.name,
              price: 50,
              unit: item.qty || '/ pack',
              image: getRecipeImg(activeRecipe),
              category: 'recipe-item',
            },
        1
      );
    });

    setAddedSuccess(true);
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    setTimeout(() => setAddedSuccess(false), 2500);
  };

  const categories = [
    { id: 'all', label: `All (${RECIPES.length})` },
    { id: 'main', label: 'Curries & Mains' },
    { id: 'breakfast', label: 'Breakfast' },
    { id: 'smoothie', label: 'Smoothies & Juices' },
    { id: 'salad', label: 'Salads & Detox' },
    { id: 'snack', label: 'Quick Snacks' },
    { id: 'dessert', label: 'Sweet Treats' },
  ];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(6px)', padding: '1rem' }}>
      <div style={{ background: '#ffffff', borderRadius: '24px', width: '100%', maxWidth: '960px', height: '90vh', maxHeight: '720px', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.3)' }}>
        
        {/* Modal Header */}
        <div style={{ padding: '1.25rem 1.75rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', padding: '0.6rem', borderRadius: '12px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(245, 158, 11, 0.3)' }}>
              <ChefHat size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#0f172a' }}>FreshMart AI Recipe Studio</h2>
                <span style={{ background: '#ecfdf5', color: '#059669', fontSize: '0.75rem', fontWeight: '800', padding: '0.2rem 0.5rem', borderRadius: '9999px', border: '1px solid #a7f3d0' }}>
                  {RECIPES.length}+ Chef Recipes
                </span>
              </div>
              <p style={{ fontSize: '0.825rem', color: '#64748b' }}>Cook fresh organic meals with 1-click grocery cart additions</p>
            </div>
          </div>

          <button onClick={onClose} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}>
            <X size={20} color="#64748b" />
          </button>
        </div>

        {/* Category Tabs & Quick Search */}
        <div style={{ padding: '0.75rem 1.75rem', background: '#ffffff', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', flex: 1, paddingBottom: '0.2rem' }}>
            {categories.map((c) => {
              const active = recipeCategory === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setRecipeCategory(c.id)}
                  style={{
                    padding: '0.4rem 0.85rem',
                    borderRadius: '9999px',
                    border: active ? '1.5px solid #10b981' : '1px solid #e2e8f0',
                    background: active ? '#ecfdf5' : '#ffffff',
                    color: active ? '#059669' : '#64748b',
                    fontWeight: active ? '700' : '600',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <div style={{ position: 'relative', width: '220px' }}>
            <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search recipes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.45rem 0.5rem 0.45rem 2.2rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.825rem',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Modal Split View */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          
          {/* Left: Recipe List */}
          <div style={{ width: '320px', borderRight: '1px solid #e2e8f0', overflowY: 'auto', padding: '0.85rem', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {filteredRecipes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94a3b8', fontSize: '0.85rem' }}>
                No recipes found matching "{searchQuery}"
              </div>
            ) : (
              filteredRecipes.map((r) => {
                const isSelected = activeRecipe && activeRecipe.id === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRecipe(r)}
                    style={{
                      padding: '0.75rem 0.85rem',
                      borderRadius: '12px',
                      background: isSelected ? '#ffffff' : 'transparent',
                      border: isSelected ? '1.5px solid #10b981' : '1px solid transparent',
                      boxShadow: isSelected ? '0 4px 12px rgba(0,0,0,0.06)' : 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      gap: '0.75rem',
                      alignItems: 'center',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <img
                      src={getRecipeImg(r)}
                      alt={r.title}
                      style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '10px', background: '#f1f5f9', flexShrink: 0 }}
                      onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: isSelected ? '800' : '600', color: isSelected ? '#059669' : '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.emoji} {r.title}
                      </div>
                      <div style={{ display: 'flex', gap: '0.6rem', fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem' }}>
                        <span><Clock size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {r.cookTime || r.prepTime || '15 min'}</span>
                        <span><Flame size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {r.calories || 250} cal</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Recipe Detail */}
          {activeRecipe && (
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.75rem', background: '#ffffff' }}>
              
              {/* Recipe Hero banner */}
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <img
                  src={getRecipeImg(activeRecipe)}
                  alt={activeRecipe.title}
                  style={{ width: '140px', height: '140px', borderRadius: '18px', objectFit: 'cover', background: '#f8fafc', padding: '6px', border: '1px solid #e2e8f0', boxShadow: '0 8px 16px rgba(0,0,0,0.06)' }}
                  onError={(e) => { e.target.onerror = null; e.target.src = assetUrl('/image/freshmart-logo.svg'); }}
                />

                <div style={{ flex: 1, minWidth: '240px' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    {activeRecipe.diet && activeRecipe.diet.map((tag) => (
                      <span key={tag} style={{ background: '#ecfdf5', color: '#047857', fontSize: '0.72rem', fontWeight: '700', padding: '0.2rem 0.55rem', borderRadius: '9999px', border: '1px solid #d1fae5' }}>
                        {tag}
                      </span>
                    ))}
                    {activeRecipe.difficulty && (
                      <span style={{ background: '#fef3c7', color: '#b45309', fontSize: '0.72rem', fontWeight: '700', padding: '0.2rem 0.55rem', borderRadius: '9999px' }}>
                        {activeRecipe.difficulty}
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.4rem' }}>
                    {activeRecipe.emoji} {activeRecipe.title}
                  </h3>

                  <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>
                    <span>⏱ Prep: <strong>{activeRecipe.prepTime || '10 min'}</strong></span>
                    <span>🍳 Cook: <strong>{activeRecipe.cookTime || '15 min'}</strong></span>
                    <span>🔥 <strong>{activeRecipe.calories || 250}</strong> Calories</span>
                    <span>👥 Servings: <strong>{activeRecipe.servings || '2-3'}</strong></span>
                  </div>

                  <button
                    onClick={handleAddAllIngredients}
                    className="btn btn-primary"
                    style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}
                  >
                    {addedSuccess ? <Check size={16} /> : <Plus size={16} />}
                    <span>{addedSuccess ? 'Ingredients Added to Basket!' : 'Add All Ingredients to Cart'}</span>
                  </button>
                </div>
              </div>

              {/* Ingredients List */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>Required Farm Ingredients</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#94a3b8' }}>
                    ({activeRecipe.ingredients ? activeRecipe.ingredients.length : 0} items)
                  </span>
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.6rem' }}>
                  {activeRecipe.ingredients && activeRecipe.ingredients.map((ing, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '0.65rem 0.85rem',
                        background: '#f8fafc',
                        borderRadius: '10px',
                        border: '1px solid #f1f5f9',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1e293b' }}>{ing.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{ing.qty}</div>
                      </div>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#059669', background: '#ecfdf5', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                        Fresh
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step by Step Instructions */}
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.75rem' }}>
                  Step-by-Step Instructions
                </h4>
                <ol style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', color: '#334155' }}>
                  {activeRecipe.steps && activeRecipe.steps.map((st, idx) => (
                    <li key={idx} style={{ lineHeight: 1.6 }}>{st}</li>
                  ))}
                </ol>

                {activeRecipe.tip && (
                  <div style={{ marginTop: '1.25rem', padding: '0.85rem 1.15rem', background: '#fef3c7', borderRadius: '12px', borderLeft: '4px solid #f59e0b', fontSize: '0.85rem', color: '#92400e' }}>
                    <strong>💡 Chef's Secret Tip:</strong> {activeRecipe.tip}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
