import { ProductCard } from './ProductCard.jsx';

export function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < 4}
          eagerFirst={index === 0}
        />
      ))}
    </div>
  );
}
