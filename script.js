document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("ecswe-form");
  var sqftInput = document.getElementById("ecswe-square-footage");
  var propertyTypeInput = document.getElementById("ecswe-property-type");
  var locationInput = document.getElementById("ecswe-location");
  var resultPanel = document.getElementById("ecswe-result-panel");
  var resultState = document.getElementById("ecswe-result-state");
  var resultIdle = document.getElementById("ecswe-result-idle");
  var resultAmount = document.getElementById("ecswe-result-amount");
  var resultSupport = document.getElementById("ecswe-result-support");
  var resultTitle = document.getElementById("ecswe-result-title");

  if (!form || !sqftInput) return;

  var rates = {
    "office-space": 1.25,
    "retail-space": 1.5,
    "warehouse-industrial": 1.0,
    "storage-facility-existing": 1.1,
    "mixed-use-building": 1.2,
    "other": 1.15
  };

  function ensureErrorNode() {
    var node = document.getElementById("ecswe-square-footage-error");
    if (node) return node;

    node = document.createElement("p");
    node.id = "ecswe-square-footage-error";
    node.className = "ecswe-field-error";
    node.hidden = true;
    node.setAttribute("aria-live", "polite");
    sqftInput.insertAdjacentElement("afterend", node);
    sqftInput.setAttribute("aria-describedby", node.id);

    return node;
  }

  var sqftError = ensureErrorNode();

  function showError(message) {
    sqftError.textContent = message;
    sqftError.hidden = false;
    sqftInput.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    sqftError.hidden = true;
    sqftError.textContent = "";
    sqftInput.removeAttribute("aria-invalid");
  }

  function getLocationMultiplier(value) {
    value = (value || "").trim().toLowerCase();
    if (!value) return 1;

    var premium = [
      "new york", "nyc", "manhattan", "brooklyn", "san francisco",
      "los angeles", "miami", "boston", "seattle", "chicago",
      "dallas", "austin", "atlanta"
    ];
    var moderate = [
      "houston", "phoenix", "denver", "nashville", "charlotte",
      "orlando", "tampa", "philadelphia", "san diego", "washington"
    ];

    if (premium.some(function (item) { return value.indexOf(item) !== -1; })) return 1.12;
    if (moderate.some(function (item) { return value.indexOf(item) !== -1; })) return 1.06;

    if (/^\d{5}$/.test(value)) {
      var zipPrefix = parseInt(value.slice(0, 2), 10);
      if (zipPrefix <= 11 || zipPrefix === 90 || zipPrefix === 94) return 1.1;
      if ((zipPrefix >= 30 && zipPrefix <= 34) || (zipPrefix >= 60 && zipPrefix <= 80)) return 1.05;
    }

    return 1;
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function buildRange(squareFootage, propertyType, location) {
    var baseRate = rates[propertyType] || rates.other;
    var adjustedRate = baseRate * getLocationMultiplier(location);

    return {
      low: Math.round((squareFootage * adjustedRate * 0.96) / 50) * 50,
      high: Math.round((squareFootage * adjustedRate * 1.28) / 50) * 50
    };
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError();

    var sqft = parseFloat(sqftInput.value);

    if (!Number.isFinite(sqft) || sqft <= 0) {
      showError("Please enter a valid square footage to see your estimate.");
      sqftInput.focus();
      return;
    }

    var range = buildRange(
      sqft,
      propertyTypeInput ? propertyTypeInput.value : "",
      locationInput ? locationInput.value : ""
    );

    resultAmount.textContent =
      formatCurrency(range.low) + " - " + formatCurrency(range.high) + " per month";
    resultTitle.textContent = "Your estimated monthly income range";
    resultSupport.textContent =
      "This estimate is directional only. Actual earnings may vary based on location, property condition, demand, and lease structure.";

    resultPanel.classList.remove("ecswe-is-inactive");
    resultIdle.hidden = true;
    resultState.hidden = false;
  });

  sqftInput.addEventListener("input", function () {
    if (sqftInput.value.trim() !== "") {
      clearError();
    }
  });
});
