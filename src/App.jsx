import { useState, useEffect, useCallback } from "react";
import "./App.css";
import { apiUrl } from "./api";
import Analytics from "./Analytics";

function formatPrice(price, currency) {
  if (price == null) return "Price N/A";
  if (currency === "AMD") return price.toLocaleString() + " ֏";
  if (currency === "USD") return "$" + price.toLocaleString();
  if (currency === "EUR") return "€" + price.toLocaleString();
  return price.toLocaleString();
}

function StatsPanel({ stats }) {
  if (!stats) return null;
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="value">{stats.total_listings}</div>
        <div className="label">Total Listings</div>
      </div>
      <div className="stat-card">
        <div className="value">
          {stats.price.avg ? stats.price.avg.toLocaleString() + " ֏" : "N/A"}
        </div>
        <div className="label">Avg Daily Price</div>
      </div>
      <div className="stat-card">
        <div className="value">
          {stats.price.min ? stats.price.min.toLocaleString() + " ֏" : "N/A"}
        </div>
        <div className="label">Min Price</div>
      </div>
      <div className="stat-card">
        <div className="value">
          {stats.price.max ? stats.price.max.toLocaleString() + " ֏" : "N/A"}
        </div>
        <div className="label">Max Price</div>
      </div>
      <div className="stat-card">
        <div className="value">{stats.dealer_count}</div>
        <div className="label">Agency</div>
      </div>
      <div className="stat-card">
        <div className="value">{stats.private_count}</div>
        <div className="label">Private</div>
      </div>
      {stats.by_district && stats.by_district.length > 0 && (
        <div className="stat-card" style={{ gridColumn: "1 / -1" }}>
          <div className="label" style={{ marginBottom: 6 }}>By District</div>
          <div className="currency-chips">
            {stats.by_district.map((d) => (
              <span className="chip" key={d.district}>
                {d.district}: {d.count} (avg {d.avg_price?.toLocaleString()} ֏, {d.avg_area} m²)
              </span>
            ))}
          </div>
        </div>
      )}
      {stats.by_rooms && stats.by_rooms.length > 0 && (
        <div className="stat-card" style={{ gridColumn: "1 / -1" }}>
          <div className="label" style={{ marginBottom: 6 }}>By Rooms</div>
          <div className="currency-chips">
            {stats.by_rooms.map((r) => (
              <span className="chip" key={r.rooms}>
                {r.rooms} rm: {r.count} listings (avg {r.avg_price?.toLocaleString()} ֏)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SpecRow({ label, value }) {
  if (!value && value !== false && value !== 0) return null;
  return (
    <div className="spec-row">
      <span className="spec-label">{label}</span>
      <span className="spec-value">{String(value)}</span>
    </div>
  );
}

function AmenityTag({ label, has }) {
  if (has === null || has === undefined) return null;
  return (
    <span className={has ? "amenity-tag has" : "amenity-tag missing"}>
      {has ? "✓" : "✗"} {label}
    </span>
  );
}

function DetailModal({ listing, onClose }) {
  if (!listing) return null;
  const photos = listing.photos || [];
  const priceHistory = listing.price_history || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>X</button>

        {photos.length > 0 && (
          <div className="photo-gallery">
            {photos.map((url, i) => (
              <img key={i} src={url} alt={"Photo " + (i + 1)} loading="lazy" />
            ))}
          </div>
        )}

        <div className="modal-header">
          <h2>{listing.title}</h2>
          <div className="modal-price">
            {formatPrice(listing.price, listing.currency)}
            {listing.price_period && <span className="price-period"> / {listing.price_period}</span>}
          </div>
          {listing.district && <div className="modal-location">{listing.district}{listing.address ? " — " + listing.address : ""}</div>}
        </div>

        {listing.description && (
          <div className="modal-description">
            <h3>Description</h3>
            <p>{listing.description}</p>
          </div>
        )}

        <div className="specs-grid">
          <h3>Property</h3>
          <div className="specs-columns">
            <div>
              <SpecRow label="Rooms" value={listing.rooms} />
              <SpecRow label="Bathrooms" value={listing.bathrooms} />
              <SpecRow label="Floor Area" value={listing.floor_area ? listing.floor_area + " m²" : null} />
              <SpecRow label="Floor" value={listing.floor && listing.total_floors ? listing.floor + "/" + listing.total_floors : listing.floor} />
              <SpecRow label="Ceiling" value={listing.ceiling_height ? listing.ceiling_height + " m" : null} />
            </div>
            <div>
              <SpecRow label="Construction" value={listing.construction_type} />
              <SpecRow label="New Build" value={listing.new_construction === true ? "Yes" : listing.new_construction === false ? "No" : null} />
              <SpecRow label="Renovation" value={listing.renovation} />
              <SpecRow label="Balcony" value={listing.balcony} />
              <SpecRow label="Elevator" value={listing.elevator === true ? "Yes" : listing.elevator === false ? "No" : null} />
            </div>
            <div>
              <SpecRow label="Max Guests" value={listing.max_guests} />
              <SpecRow label="Children" value={listing.children_welcome} />
              <SpecRow label="Pets" value={listing.pets_allowed} />
            </div>
          </div>
        </div>

        <div className="amenities-section">
          <h3>Amenities & Appliances</h3>
          <div className="amenity-tags">
            <AmenityTag label="TV" has={listing.has_tv} />
            <AmenityTag label="AC" has={listing.has_ac} />
            <AmenityTag label="Internet" has={listing.has_internet} />
            <AmenityTag label="Fridge" has={listing.has_fridge} />
            <AmenityTag label="Stove" has={listing.has_stove} />
            <AmenityTag label="Microwave" has={listing.has_microwave} />
            <AmenityTag label="Coffee Maker" has={listing.has_coffee_maker} />
            <AmenityTag label="Dishwasher" has={listing.has_dishwasher} />
            <AmenityTag label="Washer" has={listing.has_washer} />
            <AmenityTag label="Dryer" has={listing.has_dryer} />
            <AmenityTag label="Iron" has={listing.has_iron} />
            <AmenityTag label="Hair Dryer" has={listing.has_hair_dryer} />
            <AmenityTag label="Towels" has={listing.has_towels} />
            <AmenityTag label="Bed Sheets" has={listing.has_bed_sheets} />
          </div>
          <h3 style={{ marginTop: 12 }}>Views</h3>
          <div className="amenity-tags">
            <AmenityTag label="Yard" has={listing.view_yard} />
            <AmenityTag label="Street" has={listing.view_street} />
            <AmenityTag label="City" has={listing.view_city} />
            <AmenityTag label="Park" has={listing.view_park} />
            <AmenityTag label="Ararat" has={listing.view_ararat} />
          </div>
        </div>

        {priceHistory.length > 0 && (
          <div className="price-history">
            <h3>Price History</h3>
            <div className="price-history-items">
              {priceHistory.map((change, i) => (
                <span key={i} className={"price-change" + (String(change).includes("▲") ? " up" : "")}>{change}</span>
              ))}
            </div>
          </div>
        )}

        <div className="modal-meta">
          {listing.seller_name && (
            <span>Seller: <strong>{listing.seller_name}</strong>{listing.seller_rating ? " (" + listing.seller_rating + "/5)" : ""}</span>
          )}
          {listing.posted_date && <span>Posted: {listing.posted_date}</span>}
          {listing.renewed_date && <span>Renewed: {listing.renewed_date}</span>}
          {listing.is_dealer && <span className="dealer-badge">Agency</span>}
        </div>

        <div className="modal-actions">
          <a href={listing.url} target="_blank" rel="noreferrer" className="btn-primary">View on list.am</a>
        </div>
      </div>
    </div>
  );
}

function ListingCard({ listing, onSelect }) {
  const amenities = [];
  if (listing.has_ac) amenities.push("AC");
  if (listing.has_internet) amenities.push("WiFi");
  if (listing.has_washer) amenities.push("Washer");
  if (listing.elevator) amenities.push("Elevator");

  return (
    <div className="listing-card" onClick={() => onSelect(listing)}>
      <div className="image-container">
        {listing.image_url ? (
          <img src={listing.image_url} alt={listing.title} loading="lazy" />
        ) : (
          <div className="no-image">No image</div>
        )}
      </div>
      <div className="card-body">
        <div className="title">{listing.title}</div>
        <div className="price">
          {formatPrice(listing.price, listing.currency)}
          {listing.price_period && <span className="price-period"> / {listing.price_period}</span>}
        </div>
        <div className="card-specs">
          {listing.rooms && <span className="card-spec">{listing.rooms} rm</span>}
          {listing.floor_area && <span className="card-spec">{listing.floor_area} m²</span>}
          {listing.floor && <span className="card-spec">Floor {listing.floor}/{listing.total_floors || "?"}</span>}
          {amenities.map((a) => <span className="card-spec" key={a}>{a}</span>)}
        </div>
        {listing.district && <div className="card-location">{listing.district}</div>}
        <div className="card-footer">
          {listing.is_dealer ? <span className="dealer-badge">Agency</span> : <span />}
          <span className="view-link">View details</span>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRooms, setMinRooms] = useState("");
  const [maxRooms, setMaxRooms] = useState("");
  const [dealerOnly, setDealerOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [results, setResults] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("search");
  const [selectedListing, setSelectedListing] = useState(null);

  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const doSearch = useCallback(
    async (p = 1) => {
      setLoading(true);
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (district) params.set("district", district);
      if (minPrice) params.set("min_price", minPrice);
      if (maxPrice) params.set("max_price", maxPrice);
      if (minRooms) params.set("min_rooms", minRooms);
      if (maxRooms) params.set("max_rooms", maxRooms);
      if (dealerOnly) params.set("dealer_only", "true");
      params.set("page", p);
      params.set("limit", "20");

      try {
        const [searchRes, statsRes] = await Promise.all([
          fetch(apiUrl("/api/search?" + params)),
          fetch(apiUrl("/api/stats?" + params)),
        ]);
        setResults(await searchRes.json());
        setStats(await statsRes.json());
        setPage(p);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [query, district, minPrice, maxPrice, minRooms, maxRooms, dealerOnly]
  );

  useEffect(() => { doSearch(1); }, []);

  const handleSearch = (e) => { e.preventDefault(); doSearch(1); };

  const handleSelectListing = async (listing) => {
    try {
      const res = await fetch(apiUrl("/api/listing/" + listing.id));
      const full = await res.json();
      setSelectedListing(full);
    } catch {
      setSelectedListing(listing);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await fetch(apiUrl("/api/ask"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: aiQuestion }),
      });
      setAiResult(await res.json());
    } catch (err) {
      setAiResult({ answer: "Error: " + err.message, listings: [] });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="header">
        <h1>List.am Rentals</h1>
        <p>Search daily rental apartments in Armenia</p>
      </div>

      <div className="tabs">
        <button className={tab === "search" ? "active" : ""} onClick={() => setTab("search")}>Search</button>
        <button className={tab === "analytics" ? "active" : ""} onClick={() => setTab("analytics")}>Analytics</button>
        <button className={tab === "ai" ? "active" : ""} onClick={() => setTab("ai")}>AI Ask</button>
      </div>

      {tab === "search" && (
        <>
          <form className="search-bar" onSubmit={handleSearch}>
            <input type="text" placeholder="Search rentals..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <button type="submit" disabled={loading}>Search</button>
          </form>

          <div className="filters">
            <select value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">All districts</option>
              <option value="Kentron">Kentron</option>
              <option value="Arabkir">Arabkir</option>
              <option value="Davtashen">Davtashen</option>
              <option value="Ajapnyak">Ajapnyak</option>
              <option value="Malatia-Sebastia">Malatia-Sebastia</option>
              <option value="Shengavit">Shengavit</option>
              <option value="Erebuni">Erebuni</option>
              <option value="Avan">Avan</option>
              <option value="Nor Nork">Nor Nork</option>
              <option value="Nork-Marash">Nork-Marash</option>
            </select>
            <input type="number" placeholder="Min ֏/day" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
            <input type="number" placeholder="Max ֏/day" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
            <input type="number" placeholder="Min rooms" value={minRooms} onChange={(e) => setMinRooms(e.target.value)} style={{ width: 90 }} />
            <input type="number" placeholder="Max rooms" value={maxRooms} onChange={(e) => setMaxRooms(e.target.value)} style={{ width: 90 }} />
            <label>
              <input type="checkbox" checked={dealerOnly} onChange={(e) => setDealerOnly(e.target.checked)} />
              Agency only
            </label>
          </div>

          <StatsPanel stats={stats} />

          {loading ? (
            <div className="loading"><div className="spinner" /><div>Searching...</div></div>
          ) : results && results.listings.length > 0 ? (
            <>
              <div className="results-info">
                <span>{results.total} result{results.total !== 1 ? "s" : ""}</span>
                <span>Page {results.page} of {results.pages}</span>
              </div>
              <div className="listings-grid">
                {results.listings.map((l) => (
                  <ListingCard key={l.id} listing={l} onSelect={handleSelectListing} />
                ))}
              </div>
              <div className="pagination">
                <button disabled={page <= 1} onClick={() => doSearch(page - 1)}>Previous</button>
                <span>{results.page} / {results.pages}</span>
                <button disabled={page >= results.pages} onClick={() => doSearch(page + 1)}>Next</button>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="icon">&#127968;</div>
              <div>No listings found. Try a different search.</div>
            </div>
          )}
        </>
      )}

      {tab === "analytics" && <Analytics />}

      {tab === "ai" && (
        <div className="ai-section">
          <h3>Ask about rental market trends, prices, or find apartments</h3>
          <form className="ai-input" onSubmit={handleAsk}>
            <input type="text" placeholder="e.g. What's the average price for 2-room in Kentron?" value={aiQuestion} onChange={(e) => setAiQuestion(e.target.value)} />
            <button type="submit" disabled={aiLoading}>{aiLoading ? "Thinking..." : "Ask"}</button>
          </form>
          {aiResult && (
            <div className="ai-answer">
              <div style={{ whiteSpace: "pre-wrap" }}>{aiResult.answer}</div>
              {aiResult.filters && Object.keys(aiResult.filters).length > 0 && (
                <div className="ai-filters">
                  <span className="ai-filters-label">Filters used: </span>
                  {Object.entries(aiResult.filters).map(([k, v]) => (
                    <span className="chip" key={k}>{k}: {Array.isArray(v) ? v.join(", ") : String(v)}</span>
                  ))}
                </div>
              )}
              {aiResult.listings && aiResult.listings.length > 0 && (
                <div className="listings-grid" style={{ marginTop: 16 }}>
                  {aiResult.listings.map((l) => (
                    <ListingCard key={l.id} listing={l} onSelect={handleSelectListing} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <DetailModal listing={selectedListing} onClose={() => setSelectedListing(null)} />
    </div>
  );
}

export default App;
