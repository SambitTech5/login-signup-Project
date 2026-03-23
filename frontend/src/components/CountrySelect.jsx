import React, { useState, useRef, useEffect } from "react";
import countries from "../countries";

export default function CountrySelect({ value, onSelect }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef();

  const selectedCountry = countries.find(c => c.code === value) || countries[0];

  // close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // FILTER countries based on search
  const filteredCountries =
    search.trim() === ""
      ? countries                     // ← SHOW ALL COUNTRIES
      : countries.filter((c) =>
          (c.name + c.dial_code)
            .toLowerCase()
            .includes(search.toLowerCase())
        );

  return (
    <div className="country-select" ref={ref}>
      
      {/* SELECT BUTTON */}
      <div className="country-selected" onClick={() => setOpen(!open)}>
        <span>{selectedCountry.name} {selectedCountry.dial_code}</span>
        <span className="arrow">{open ? "▲" : "▼"}</span>
      </div>

      {/* DROPDOWN */}
      {open && (
        <div className="country-dropdown">

          {/* SEARCH BOX */}
          <div className="country-search-box">
            <input
              type="text"
              placeholder="Search country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* COUNTRY LIST */}
          <ul className="country-list">
            {filteredCountries.map((c) => (
              <li
                key={c.code}
                className="country-item"
                onClick={() => {
                  onSelect(c);
                  setOpen(false);
                  setSearch("");
                }}
              >
                <span>{c.name}</span>
                <span className="dial">{c.dial_code}</span>
              </li>
            ))}
          </ul>

        </div>
      )}
    </div>
  );
}