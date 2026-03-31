import { useState, useEffect, useCallback } from "react";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { apiUrl } from "./api";
import yerevanDistricts from "./yerevanDistricts";

function BarChart({ items, labelKey, valueKey, suffix }) {
  if (!items || items.length === 0) return null;
  const max = Math.max(...items.map((i) => i[valueKey] || 0));
  return (
    <div className="bar-chart">
      {items.map((item, idx) => (
        <div className="bar-row" key={idx}>
          <span className="bar-label">{item[labelKey]}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: max ? (item[valueKey] / max) * 100 + "%" : 0 }}
            />
          </div>
          <span className="bar-value">
            {item[valueKey]?.toLocaleString()}
            {suffix || ""}
          </span>
        </div>
      ))}
    </div>
  );
}

function AmenityBar({ label, pct }) {
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <div className="bar-track">
        <div
          className="bar-fill"
          style={{
            width: pct + "%",
            background: pct > 70 ? "#30d158" : pct > 40 ? "#ff9f0a" : "#ff453a",
          }}
        />
      </div>
      <span className="bar-value">{pct}%</span>
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(apiUrl("/api/analytics"))
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  const loadDistrict = useCallback((name) => {
    setSelected(name);
    setDetail(null);
    fetch(apiUrl("/api/analytics?district=" + encodeURIComponent(name)))
      .then((r) => r.json())
      .then((d) => setDetail(d.detail));
  }, []);

  const getColor = (districtName) => {
    if (!data) return "#ccc";
    const d = data.districts.find((x) => x.district === districtName);
    if (!d) return "#ddd";
    const price = d.avg_price;
    if (price > 18000) return "#ff453a";
    if (price > 14000) return "#ff9f0a";
    if (price > 11000) return "#30d158";
    return "#64d2ff";
  };

  const onEachFeature = (feature, layer) => {
    const name = feature.properties.name;
    const d = data?.districts.find((x) => x.district === name);
    const tooltip = d
      ? name + ": " + d.count + " listings, avg " + d.avg_price?.toLocaleString() + " ֏"
      : name + ": no data";
    layer.bindTooltip(tooltip, { sticky: true });
    layer.on("click", () => loadDistrict(name));
  };

  const districtStyle = (feature) => ({
    fillColor: getColor(feature.properties.name),
    weight: selected === feature.properties.name ? 3 : 1.5,
    color: selected === feature.properties.name ? "#0071e3" : "#fff",
    fillOpacity: selected === feature.properties.name ? 0.7 : 0.5,
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
        <div>Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="analytics">
      <div className="analytics-map-section">
        <h3>Yerevan Districts — Daily Rental Prices</h3>
        <div className="map-legend">
          <span className="legend-item"><span className="legend-dot" style={{ background: "#64d2ff" }} /> &lt;11k ֏</span>
          <span className="legend-item"><span className="legend-dot" style={{ background: "#30d158" }} /> 11-14k ֏</span>
          <span className="legend-item"><span className="legend-dot" style={{ background: "#ff9f0a" }} /> 14-18k ֏</span>
          <span className="legend-item"><span className="legend-dot" style={{ background: "#ff453a" }} /> &gt;18k ֏</span>
        </div>
        <MapContainer
          center={[40.1772, 44.5035]}
          zoom={12}
          style={{ height: 420, borderRadius: 12 }}
          scrollWheelZoom={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          <GeoJSON
            key={selected || "all"}
            data={yerevanDistricts}
            style={districtStyle}
            onEachFeature={onEachFeature}
          />
        </MapContainer>
        <p className="map-hint">Click a district on the map to see detailed analytics</p>
      </div>

      <div className="analytics-overview">
        <h3>All Districts Overview</h3>
        <div className="district-table">
          <div className="dt-header">
            <span>District</span>
            <span>Listings</span>
            <span>Avg Price</span>
            <span>Avg Area</span>
            <span>AC %</span>
            <span>WiFi %</span>
          </div>
          {data.districts.map((d) => (
            <div
              key={d.district}
              className={"dt-row" + (selected === d.district ? " active" : "")}
              onClick={() => loadDistrict(d.district)}
            >
              <span className="dt-name">{d.district}</span>
              <span>{d.count}</span>
              <span>{d.avg_price?.toLocaleString()} ֏</span>
              <span>{d.avg_area} m²</span>
              <span>{d.pct_ac}%</span>
              <span>{d.pct_internet}%</span>
            </div>
          ))}
        </div>
      </div>

      {detail && (
        <div className="analytics-detail">
          <h3>{selected} — Detailed Analytics</h3>

          <div className="detail-grid">
            <div className="detail-card">
              <h4>Price per m² (daily)</h4>
              <div className="detail-stat">
                <span className="big-num">{detail.price_per_sqm.avg} ֏</span>
                <span className="stat-sub">
                  {detail.price_per_sqm.min} — {detail.price_per_sqm.max} ֏
                </span>
              </div>
            </div>

            <div className="detail-card">
              <h4>Price Trends</h4>
              <div className="detail-stat">
                <span className="trend-down">{detail.price_trends.total_drops} drops</span>
                <span className="trend-up">{detail.price_trends.total_increases} increases</span>
                <span className="stat-sub">
                  across {detail.price_trends.listings_with_changes} listings
                </span>
              </div>
            </div>

            <div className="detail-card wide">
              <h4>By Rooms</h4>
              <BarChart
                items={detail.by_rooms}
                labelKey="rooms"
                valueKey="avg_price"
                suffix=" ֏"
              />
            </div>

            <div className="detail-card wide">
              <h4>By Renovation</h4>
              <BarChart
                items={detail.by_renovation}
                labelKey="type"
                valueKey="avg_price"
                suffix=" ֏"
              />
            </div>

            <div className="detail-card wide">
              <h4>By Construction</h4>
              <BarChart
                items={detail.by_construction}
                labelKey="type"
                valueKey="avg_price"
                suffix=" ֏"
              />
            </div>

            <div className="detail-card wide">
              <h4>Amenity Availability</h4>
              <AmenityBar label="TV" pct={detail.amenities_pct.tv} />
              <AmenityBar label="AC" pct={detail.amenities_pct.ac} />
              <AmenityBar label="Internet" pct={detail.amenities_pct.internet} />
              <AmenityBar label="Fridge" pct={detail.amenities_pct.fridge} />
              <AmenityBar label="Washer" pct={detail.amenities_pct.washer} />
              <AmenityBar label="Microwave" pct={detail.amenities_pct.microwave} />
              <AmenityBar label="Dishwasher" pct={detail.amenities_pct.dishwasher} />
              <AmenityBar label="Coffee Maker" pct={detail.amenities_pct.coffee_maker} />
              <AmenityBar label="Iron" pct={detail.amenities_pct.iron} />
              <AmenityBar label="Hair Dryer" pct={detail.amenities_pct.hair_dryer} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
