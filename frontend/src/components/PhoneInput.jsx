import React, { useState, useEffect } from "react";

/**
 * Props:
 * - country: object {code,name,dial_code}
 * - value: full phone string (e.g. "+918658313100")
 * - onChange: returns full phone string
 */

export default function PhoneInput(
  { country = { dial_code: "+91" }, value = "", onChange }
) {

  const [local, setLocal] = useState("");

  // Sync local number when value changes (important for voice input)
  useEffect(() => {
    if (!value) {
      setLocal("");
      return;
    }

    const dialCode = country?.dial_code || "";
    const localNumber = value.replace(dialCode, "");

    setLocal(localNumber);
  }, [value, country]);

  // Update parent when country changes
  useEffect(() => {
    const full = (country.dial_code || "") + (local || "");
    onChange && onChange(full);
    // eslint-disable-next-line
  }, [country]);

  const onLocalChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);

    setLocal(digits);

    const full = (country.dial_code || "") + digits;

    onChange && onChange(full);
  };

  return (
    <div className="phone-field">

      <div className="phone-code-wrap">
        <div className="phone-code-static">
          {country?.dial_code}
        </div>
      </div>

      <input
        className="phone-number"
        type="tel"
        placeholder="Phone number"
        value={local}
        onChange={onLocalChange}
        inputMode="numeric"
      />

    </div>
  );
}