import axios from 'axios';
import { Fragment, useEffect, useState } from 'react';
import '../src/styles/pages/orders.css';
import { Link, useNavigate } from 'react-router';
import dayjs from 'dayjs';
import { Header } from './utils/header';
import { useCartStore } from '../store/cartStore.jsx';

// ----------------------
// ✅ TypeScript types
// ----------------------
export type Product = {
  id: string;
  name: string;
  image: string;
  keywords: string[];
  rating: {
    stars: number;
    count: number;
  };
  priceCents: number;
  createdAt: string;
  updatedAt: string;
};

export type OrderProductItem = {
  productId: string;
  quantity: number;
  estimatedDeliveryTimeMs: number;
  product: Product;
};

export type OrderItem = {
  id: string;
  orderTimeMs: number;
  totalCostCents: number;
  products: OrderProductItem[];
  createdAt: string;
  updatedAt: string;
};

// ----------------------
// ✅ Component
// ----------------------
export function Order() {
  const getCheckouts = useCartStore((state) => state.getCheckouts);

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const navigate = useNavigate();

  async function loadOrders() {
    try {
      const response = await axios.get<OrderItem[]>('/api/orders?expand=products');
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to load orders', error);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  // ⭐ ADD TO CART — works instantly
  async function addToCart(productId: string, qty: number | null) {
    try {
      await axios.post('/api/cart-items', {
        productId,
        quantity: qty
      });

      // ⭐ Refresh cart so checkout updates immediately
      await getCheckouts();

      // ⭐ Go to checkout AFTER refresh
      navigate('/cheackout');
    } catch (error) {
      console.error('Failed to add to cart', error);
    }
  }

  return (
    <>
      <title>Orders</title>

      <Header />

      <div className="orders-page">
        <div className="page-title">Your Orders</div>

        <div className="orders-grid">
          {orders?.length ? (
            orders.map((orderItem) => (
              <div className="order-container" key={orderItem.id}>
                <div className="order-header">
                  <div className="order-header-left-section">
                    <div className="order-date">
                      <div className="order-header-label">Order Placed:</div>
                      <div>{dayjs(orderItem.orderTimeMs).format('D MMMM')}</div>
                    </div>

                    <div className="order-total">
                      <div className="order-header-label">Total:</div>
                      <div>${(orderItem.totalCostCents / 100).toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="order-header-right-section">
                    <div className="order-header-label">Order ID:</div>
                    <div>{orderItem.id}</div>
                  </div>
                </div>

                <div className="order-details-grid">
                  {orderItem.products?.length ? (
                    orderItem.products.map((productItem) => (
                      <Fragment key={productItem.productId}>
                        <div className="product-image-container">
                          <img src={productItem.product.image} alt={productItem.product.name} />
                        </div>

                        <div className="product-details">
                          <div className="product-name">{productItem.product.name}</div>

                          <div className="product-delivery-date">
                            Arriving on: {dayjs(productItem.estimatedDeliveryTimeMs).format('D MMMM')}
                          </div>

                          <div className="product-quantity">
                            Quantity: {productItem.quantity}
                          </div>

                          <button
                            className="buy-again-button button-primary"
                            onClick={() => addToCart(productItem.productId, productItem.quantity)}
                          >
                            <img className="buy-again-icon" src="images/icons/buy-again.png" />
                            <span className="buy-again-message">Add to Cart</span>
                          </button>
                        </div>

                        <div className="product-actions">
                          <Link to={`/tracking/${orderItem.id}/${productItem.productId}`}>
                            <button className="track-package-button button-secondary">
                              Track package
                            </button>
                          </Link>
                        </div>
                      </Fragment>
                    ))
                  ) : (
                    <div>No products found in this order.</div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div>No orders found.</div>
          )}
        </div>
      </div>
    </>
  );
}