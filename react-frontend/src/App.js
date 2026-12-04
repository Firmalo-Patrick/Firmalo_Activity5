import { useEffect, useState } from 'react';
import './App.css';
import QueryCharts from './components/QueryCharts';

const API_URL = 'http://127.0.0.1:8000/api/v1/products/queries';

const peso = (value) => {
  const number = Number(value);

  return `₱${(Number.isFinite(number) ? number : 0).toLocaleString(
    'en-PH',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
};

const getArray = (data, key) => {
  return Array.isArray(data?.[key]) ? data[key] : [];
};

const getMetric = (data, key) => {
  const value = data?.[key];

  if (typeof value === 'object' && value !== null) {
    return Number(
      value.value ??
      value.total ??
      value.average ??
      value.price ??
      0
    );
  }

  return Number(value ?? 0);
};

function StatCard({ title, value, description, icon, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-card-top">
        <span className="stat-title">{title}</span>
        <span className="stat-icon">{icon}</span>
      </div>

      <h2 className="stat-value">{value}</h2>
      <p className="stat-description">{description}</p>
    </div>
  );
}

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchQueries = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error(`API Error: ${response.status}`);
        }

        const result = await response.json();

        const queryData =
          result?.data?.data ??
          result?.data ??
          result;

        if (isMounted) {
          setData(queryData);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || 'Unable to load dashboard data.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchQueries();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalPrice = getMetric(data, 'total_price');
  const averagePrice = getMetric(data, 'average_price');
  const highestPrice = getMetric(data, 'highest_price');
  const lowestPrice = getMetric(data, 'lowest_price');

  const products = getArray(data, 'name_and_price');
  const totalCategories = getArray(data, 'total_price_per_category');
  const averageCategories = getArray(
    data,
    'average_price_per_category'
  );

  return (
    <div className="dashboard-container">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">P</div>

          <div>
            <h2>Product API</h2>
            <p>Activity 5 Dashboard</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <a href="#dashboard" className="active">
            ▦ Dashboard
          </a>

          <a href="#analytics">
            ▣ Query Analytics
          </a>

          <a href="#products">
            ▤ Product Tables
          </a>
        </nav>

        <div className="sidebar-footer">
          <span className="online-indicator"></span>
          Laravel API Connected
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content" id="dashboard">

        {/* HEADER */}
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Activity 5 — Eloquent ORM Dashboard</p>
          </div>

          <div className="status-label">
            <span className="online-indicator"></span>
            Live API Data
          </div>
        </header>

        {/* LOADING MESSAGE */}
        {loading && (
          <div className="message">
            Loading dashboard data...
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="error-message">
            <h3>Unable to load dashboard</h3>
            <p>{error}</p>
            <p>
              Make sure Laravel is running at
              http://127.0.0.1:8000.
            </p>
          </div>
        )}

        {/* DASHBOARD DATA */}
        {!loading && !error && data && (
          <>

            {/* FOUR KPI CARDS */}
            <section className="stats-grid">

              <StatCard
                title="Total Product Prices"
                value={peso(totalPrice)}
                description="Combined value of products"
                icon="₱"
                color="teal"
              />

              <StatCard
                title="Average Price"
                value={peso(averagePrice)}
                description="Average product price"
                icon="◷"
                color="purple"
              />

              <StatCard
                title="Highest Price"
                value={peso(highestPrice)}
                description="Most expensive product"
                icon="↗"
                color="orange"
              />

              <StatCard
                title="Lowest Price"
                value={peso(lowestPrice)}
                description="Least expensive product"
                icon="↘"
                color="pink"
              />

            </section>

            {/* ELEVEN CHARTS */}
            <section
              id="analytics"
              className="dashboard-charts-section"
            >
              <div className="section-heading">
                <div>
                  <h2>Analytics Overview</h2>
                  <p>
                    15 total visualizations: 4 KPI cards
                    and 11 different charts.
                  </p>
                </div>
              </div>

              <QueryCharts data={data} />
            </section>

            {/* TWO TABLES */}
            <section
              id="products"
              className="product-summary"
            >
              <h2>Product Data Tables</h2>

              <p>
                Detailed product and category information
                retrieved from your Laravel API.
              </p>

              {/* TABLE 1 */}
              <div className="data-table-card">
                <h3>Table 1: Product List</h3>

                <div className="table-wrapper">
                  <table className="dashboard-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Product Name</th>
                        <th>Price</th>
                      </tr>
                    </thead>

                    <tbody>
                      {products.slice(0, 15).map((product, index) => (
                        <tr key={product.id ?? index}>
                          <td>{product.id ?? index + 1}</td>
                          <td>{product.name ?? 'Unnamed Product'}</td>
                          <td>{peso(product.price)}</td>
                        </tr>
                      ))}

                      {products.length === 0 && (
                        <tr>
                          <td colSpan="3">
                            No product records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TABLE 2 */}
              <div className="data-table-card">
                <h3>Table 2: Category Summary</h3>

                <div className="table-wrapper">
                  <table className="dashboard-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Total Price</th>
                        <th>Average Price</th>
                      </tr>
                    </thead>

                    <tbody>
                      {totalCategories.map((category, index) => {
                        const categoryName =
                          category.name ??
                          category.category_name ??
                          'Uncategorized';

                        const average = averageCategories.find(
                          (item) =>
                            (item.name ?? item.category_name) ===
                            categoryName
                        );

                        return (
                          <tr key={index}>
                            <td>{categoryName}</td>

                            <td>
                              {peso(category.total_price)}
                            </td>

                            <td>
                              {peso(
                                average?.avg_price ??
                                average?.average_price ??
                                0
                              )}
                            </td>
                          </tr>
                        );
                      })}

                      {totalCategories.length === 0 && (
                        <tr>
                          <td colSpan="3">
                            No category records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </section>
          </>
        )}

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <p>Activity 5 | Product Analytics Dashboard</p>
        </footer>

      </main>
    </div>
  );
}

export default App;
