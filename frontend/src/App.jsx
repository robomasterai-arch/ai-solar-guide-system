
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Assistant from "./components/Assistant";

import {
  lazy,
  Suspense,
  useEffect,
  useState
} from "react";

import "./App.css";

import Report from "./components/Report";
import DayChart from "./components/DayChart";
import AiApplianceInput from "./components/AiApplianceInput";

const SolarWorkspace = lazy(
  () => import("./components/solar/SolarWorkspace")
);

const API = "/api";

/* =================================
   SOLAR COMPONENT DATABASE
================================= */

const COMPONENT_CATEGORIES = [
  {
    id: "panels",
    name: "Solar Panels",
    icon: "☀️",
    description: "Photovoltaic panels that convert sunlight into electricity.",
    items: [
      {
        name: "Monocrystalline Panel",
        type: "Solar Panel",
        description: "A commonly used high-efficiency photovoltaic panel.",
        specs: [
          "High-efficiency solar technology",
          "Silicon photovoltaic cells",
          "DC electrical output"
        ],
        applications: "Residential, commercial and industrial solar systems."
      },
      {
  name: "JinkoSolar Tiger Neo 605W",
  type: "N-Type TOPCon Solar Panel",
  description:
    "605W monofacial photovoltaic module from JinkoSolar's Tiger Neo 72HL4-(V) series.",
  specs: [
    "N-type monocrystalline TOPCon cells",
    "144 half-cut cells (72 × 2)",
    "Monofacial module",
    "IP68 rated junction box"
  ],
  applications:
    "Photovoltaic systems where the module's electrical and mechanical ratings are compatible.",
  product: {
    manufacturer: "JinkoSolar",
    model: "JKM605N-72HL4-V",
    series: "Tiger Neo 72HL4-(V)",
    technology: "N-type monocrystalline TOPCon",
    testCondition: "STC: 1000 W/m², cell temperature 25°C, AM 1.5",
    specifications: [
      ["Rated Power", "605 W"],
      ["Maximum Power Voltage (Vmp)", "43.09 V"],
      ["Maximum Power Current (Imp)", "14.04 A"],
      ["Open Circuit Voltage (Voc)", "51.71 V"],
      ["Short Circuit Current (Isc)", "14.85 A"],
      ["Module Efficiency", "23.42%"],
      ["Power Tolerance", "0 to +3%"],
      ["Dimensions", "2278 × 1134 × 30 mm"],
      ["Weight", "27 kg"],
      ["Cell Count", "144"]
    ],
    advancedTechnology: [
      "N-type monocrystalline TOPCon",
      "HOT 3.0 technology",
      "SMBB technology",
      "Anti-PID protection"
    ],
    warranty: [
      ["Product Warranty", "12 Years"],
      ["Linear Power Warranty", "30 Years"],
      ["First-Year Degradation", "1%"],
      ["Annual Degradation", "0.40%"],
      ["Power at Year 30", "87.4%"]
    ],
    mechanicalSpecifications: [
      ["Cell Configuration", "144 (72 × 2)"],
      ["Front Glass", "3.2 mm"],
      ["Frame", "Anodized Aluminum"],
      ["Junction Box", "IP68"],
      ["Module Weight", "27 kg"],
      ["Dimensions", "2278 × 1134 × 30 mm"],
      ["Fire Rating", "Class C"]
    ],
    temperatureCoefficients: [
      ["Pmax", "-0.29%/°C"],
      ["Voc", "-0.25%/°C"],
      ["Isc", "+0.045%/°C"]
    ],
    systemLimits: [
      ["Maximum System Voltage", "1000/1500 VDC"],
      ["Maximum Series Fuse", "25 A"],
      ["Operating Temperature", "-40°C to +70°C"]
    ],
    datasheetUrl:
      "https://www.jinkosolar.com/uploads/JKM580-605N-72HL4-%28V%29-F10-EN.pdf"
  }
},
      {
        name: "Polycrystalline Panel",
        type: "Solar Panel",
        description: "A photovoltaic panel manufactured using multiple silicon crystals.",
        specs: [
          "Multi-crystal silicon cells",
          "Photovoltaic energy generation",
          "DC electrical output"
        ],
        applications: "Suitable solar installations based on project requirements."
      },
      {
        name: "Bifacial Panel",
        type: "Solar Panel",
        description: "A solar panel designed to capture sunlight from both sides.",
        specs: [
          "Front-side power generation",
          "Rear-side power generation",
          "Performance depends on reflected light"
        ],
        applications: "Suitable ground-mounted and reflective-surface installations."
      }
    ]
  },
  {
    id: "batteries",
    name: "Batteries",
    icon: "🔋",
    description: "Explore batteries used for storing solar energy.",
    items: [
      {
        name: "Lithium Battery",
        type: "Energy Storage",
        description: "Rechargeable battery technology used in energy storage systems.",
        specs: [
          "Rechargeable technology",
          "Battery management requirements",
          "Available in different capacities"
        ],
        applications: "Solar energy storage and backup systems."
      },
      {
        name: "Lead Acid Battery",
        type: "Energy Storage",
        description: "Traditional rechargeable battery technology.",
        specs: [
          "Rechargeable battery",
          "Available in deep-cycle variants",
          "Requires suitable charging control"
        ],
        applications: "Compatible backup and solar storage systems."
      },
      {
        name: "LiFePO4 Battery",
        type: "Lithium Battery",
        description: "Lithium iron phosphate battery technology.",
        specs: [
          "Lithium iron phosphate chemistry",
          "Rechargeable energy storage",
          "Requires compatible battery management"
        ],
        applications: "Residential and commercial energy storage."
      },
      {
        name: "Pylontech US5000",
        type: "48V LiFePO4 Battery",
        description:
          "A modular lithium iron phosphate battery designed for residential energy storage.",
        specs: [
          "Lithium Iron Phosphate (LFP) chemistry",
          "Rack-compatible modular battery",
          "RS485 and CAN communication",
          "Integrated battery management system"
        ],
        applications:
          "Residential energy storage and compatible off-grid or hybrid solar systems.",
        product: {
          manufacturer: "Pylontech",
          model: "US5000",
          series: "US Series",
          technology: "Lithium Iron Phosphate (LiFePO4)",
          specifications: [
            ["Nominal Voltage", "48 V"],
            ["Nominal Capacity", "4.8 kWh"],
            ["Usable Capacity", "4.56 kWh"],
            ["Depth of Discharge", "95%"],
            ["Recommended Charge/Discharge Current", "80 A"],
            ["Maximum Continuous Charge/Discharge Current", "100 A"],
            ["Peak Current (15 min)", "101–120 A"],
            ["Peak Current (15 sec)", "121–200 A"],
            ["Dimensions (W × D × H)", "442 × 420 × 161 mm"],
            ["Weight", "39.7 kg"],
            ["Communication", "RS485 / CAN"],
            ["Maximum Modules per String", "16"],
            ["Charging Temperature", "0°C to 55°C"],
            ["Discharging Temperature", "-10°C to 55°C"],
            ["Operating Protection Rating", "IP20"],
            ["Cycle Life", ">8,000 cycles at 25°C"],
            ["Design Life", "15+ years at 25°C"]
          ],
          datasheetUrl:
            "https://en.pylontech.com.cn/profile/upload/2024/09/25/RESS-Installation%20Manual-US5000%20US5000-B%205PMPA08-00219_V1.0_20240925124144A058.pdf"
        }
      }
    ]
  },
  {
    id: "inverters",
    name: "Inverters",
    icon: "⚡",
    description: "Learn about DC to AC power conversion.",
    items: [
      {
        name: "Hybrid Inverter",
        type: "Solar Inverter",
        description: "Designed to coordinate solar, battery and grid energy.",
        specs: [
          "Solar input support",
          "Battery integration",
          "Grid interaction"
        ],
        applications: "Hybrid residential and commercial solar systems."
      },
      {
        name: "Off-Grid Inverter",
        type: "Solar Inverter",
        description: "Designed for systems operating independently of the utility grid.",
        specs: [
          "Standalone operation",
          "Battery integration",
          "AC power output"
        ],
        applications: "Standalone solar power systems."
      },
      {
        name: "On-Grid Inverter",
        type: "Solar Inverter",
        description: "Converts solar DC power for grid-connected systems.",
        specs: [
          "Grid-connected operation",
          "DC to AC conversion",
          "Grid compatibility requirements"
        ],
        applications: "Grid-connected photovoltaic installations."
      },
      {
        name: "Victron MultiPlus-II 48/5000/70-50",
        type: "48V Hybrid Inverter / Charger",
        description:
          "A multifunctional inverter-charger designed for compatible energy storage and off-grid systems.",
        specs: [
          "48V DC battery system",
          "230V AC output",
          "Integrated battery charger",
          "PowerControl and PowerAssist",
          "Parallel and three-phase expansion support"
        ],
        applications:
          "Compatible residential energy storage and off-grid applications.",
        product: {
          manufacturer: "Victron Energy",
          model: "MultiPlus-II 48/5000/70-50",
          series: "MultiPlus-II",
          technology: "Inverter / Battery Charger",
          specifications: [
            ["Nominal Battery Voltage", "48 V"],
            ["DC Input Voltage Range", "38–66 V"],
            ["AC Output Voltage", "230 V ± 2%"],
            ["Output Frequency", "50 Hz ± 0.1%"],
            ["Continuous Output Power (25°C)", "4000 W"],
            ["Continuous Output Power (40°C)", "3700 W"],
            ["Continuous Output Power (65°C)", "3000 W"],
            ["Apparent Output Power", "5000 VA"],
            ["Peak Power", "9000 W"],
            ["Maximum Efficiency", "96%"],
            ["Battery Charger Current", "70 A"],
            ["AC Input Voltage Range", "187–265 V"],
            ["AC Input Frequency", "45–65 Hz"],
            ["Maximum Feed-through Current", "50 A"],
            ["Operating Temperature", "-20°C to +65°C"],
            ["Protection Category", "IP21"],
            ["Weight", "29 kg"],
            ["Dimensions (H × W × D)", "565 × 320 × 148 mm"]
          ],
          datasheetUrl:
            "https://www.victronenergy.com/upload/documents/Datasheet-MultiPlus-II-inverter-charger-3K-3K-GX-5K-5K-GX-off-grid-EN-AUS-.pdf"
        }
      }
    ]
  },
  {
    id: "controllers",
    name: "Charge Controllers",
    icon: "🎛️",
    description: "Explore solar battery charging control technologies.",
    items: [
      {
        name: "MPPT Controller",
        type: "Charge Controller",
        description: "Tracks the maximum power point of a solar panel.",
        specs: [
          "Maximum power point tracking",
          "Charging regulation",
          "Solar input compatibility"
        ],
        applications: "Solar battery charging systems."
      },
      {
        name: "PWM Controller",
        type: "Charge Controller",
        description: "Uses pulse-width modulation for battery charging.",
        specs: [
          "PWM charging regulation",
          "Battery charging control",
          "Solar input compatibility"
        ],
        applications: "Suitable solar charging systems based on ratings."
      },
      {
        name: "Victron SmartSolar MPPT 150/60",
        type: "MPPT Solar Charge Controller",
        description:
          "A high-efficiency MPPT solar charge controller with advanced battery charging management.",
        specs: [
          "Maximum PV open-circuit voltage: 150V",
          "Maximum battery charge current: 60A",
          "Supports 12V, 24V, 36V and 48V battery systems",
          "Bluetooth monitoring with compatible accessories"
        ],
        applications:
          "Solar charging systems with compatible PV and battery configurations.",
        product: {
          manufacturer: "Victron Energy",
          model: "SmartSolar MPPT 150/60",
          series: "SmartSolar",
          technology: "Maximum Power Point Tracking (MPPT)",
          specifications: [
            ["Maximum PV Open Circuit Voltage", "150 V absolute maximum"],
            ["PV Startup and Operating Voltage Limit", "145 V"],
            ["Maximum Battery Charge Current", "60 A"],
            ["Supported Battery Voltages", "12 / 24 / 36 / 48 V"],
            ["Maximum PV Power (12V)", "860 W"],
            ["Maximum PV Power (24V)", "1720 W"],
            ["Maximum PV Power (36V)", "2580 W"],
            ["Maximum PV Power (48V)", "3440 W"],
            ["Maximum PV Short Circuit Current", "50 A"],
            ["Peak Efficiency", "98%"],
            ["Self Consumption", "<35 mA at 12V; <20 mA at 48V"]
          ],
          datasheetUrl:
            "https://www.victronenergy.com/upload/documents/Manual-SmartSolar-charge-controller-MPPT-150-60-up-to-250-70-EN.pdf"
        }
      }
    ]
  },
  {
    id: "protection",
    name: "Protection Devices",
    icon: "🛡️",
    description: "Learn about protective devices used in solar systems.",
    items: [
      {
        name: "DC Circuit Breaker",
        type: "Protection",
        description: "Provides overcurrent protection in suitable DC circuits.",
        specs: [
          "DC-rated equipment",
          "Overcurrent protection",
          "Voltage and current ratings"
        ],
        applications: "Suitable DC electrical protection systems."
      },
      {
        name: "Surge Protection Device",
        type: "Protection",
        description: "Helps protect equipment against transient voltage surges.",
        specs: [
          "Surge protection",
          "Equipment protection",
          "Correct voltage rating required"
        ],
        applications: "Suitable AC and DC protection applications."
      },
      {
        name: "Fuse",
        type: "Protection",
        description: "An overcurrent protection device.",
        specs: [
          "Overcurrent protection",
          "Current rating",
          "DC-rated variants"
        ],
        applications: "Appropriately rated electrical protection systems."
      },
      {
        name: "CHINT NB1-63DC Circuit Breaker",
        type: "DC Miniature Circuit Breaker",
        description:
          "A DC circuit protection device designed for compatible photovoltaic and DC electrical applications.",
        specs: [
          "DC miniature circuit breaker",
          "Available in 1P, 2P and 4P variants",
          "Rated current range: 1–63A",
          "Short-circuit protection",
          "Model-specific voltage ratings"
        ],
        applications:
          "DC electrical protection applications, subject to model and system compatibility.",
        product: {
          manufacturer: "CHINT",
          model: "NB1-63DC",
          series: "NB1-63DC",
          technology: "DC Miniature Circuit Breaker",
          specifications: [
            ["Product Type", "DC Miniature Circuit Breaker"],
            ["Rated Current Range", "1–63 A"],
            ["1-Pole Rated Voltage", "250 V DC"],
            ["2-Pole Rated Voltage", "500 V DC"],
            ["4-Pole Rated Voltage", "1000 V DC"],
            ["Rated Short-Circuit Breaking Capacity", "6 kA"],
            ["Available Pole Configurations", "1P / 2P / 4P"],
            ["Applicable Standard", "IEC/EN 60947-2"],
            ["Tripping Curve", "Type C"],
            ["Operating Temperature", "-35°C to +70°C"],
            ["Mechanical Life", "20,000 operations"],
            ["Electrical Life", "1,500 operations"],
            ["Protection Degree", "IP20"]
          ],
          datasheetUrl:
            "https://www.chintglobal.com/global/en/products/low-voltage/iec/final-power-distribution/nb1-63dc.html"
        }
      }
    ]
  },
  {
    id: "cables",
    name: "Cables & Connectors",
    icon: "🔌",
    description: "Explore cables and connectors used in solar systems.",
    items: [
      {
        name: "Solar DC Cable",
        type: "Cable",
        description: "Cable designed for suitable photovoltaic applications.",
        specs: [
          "DC application",
          "Insulation rating",
          "Conductor cross-section"
        ],
        applications: "Photovoltaic electrical installations."
      },
      {
        name: "MC4 Connector",
        type: "Connector",
        description: "A connector commonly used with photovoltaic panels.",
        specs: [
          "PV connector",
          "Compatible connector pairing",
          "Rated voltage and current"
        ],
        applications: "Compatible photovoltaic panel connections."
      },
      {
        name: "AC Cable",
        type: "Cable",
        description: "Cable used in appropriately designed AC circuits.",
        specs: [
          "AC application",
          "Conductor size",
          "Insulation rating"
        ],
        applications: "Suitable AC electrical installations."
      },
      {
        name: "DIGITUS Solar Cable 4mm² (5m)",
        type: "Solar DC Extension Cable with MC4",
        description:
          "A pre-assembled solar extension cable pair with MC4 connectors for compatible photovoltaic applications.",
        specs: [
          "4mm² tinned copper conductor",
          "5 metre cable length",
          "Pre-assembled MC4 connectors",
          "UV-resistant XLPO insulation",
          "Red and black cable pair"
        ],
        applications:
          "Photovoltaic extension cable applications where electrical ratings and connector compatibility are verified.",
        product: {
          manufacturer: "DIGITUS",
          model: "DK-SCEC64-0050",
          series: "Solar Extension Cable",
          technology: "Tinned Copper Solar Cable",
          specifications: [
            ["Cable Length", "5 m"],
            ["Conductor Cross-section", "4 mm²"],
            ["Conductor Material", "Tinned Copper Wire"],
            ["Rated Voltage", "1500 V DC / 1000 V AC"],
            ["Rated Current", "30 A"],
            ["Conductor Diameter", "2.4 mm"],
            ["Insulation Material", "XLPO"],
            ["Jacket Material", "XLPO"],
            ["Plug Material", "PPE / PA66"],
            ["Operating Temperature", "-40°C to +85°C"],
            ["Connector Type", "MC4 Plug / Socket"],
            ["Cable Colour", "1 Red / 1 Black"],
            ["Protection Rating", "IP65 / IP68"],
            ["Contact Resistance", "≤0.509 Ω"],
            ["Applicable Standards", "EN 50618, EN 62852:2015, UL94 V-0"]
          ],
          datasheetUrl:
            "https://www.assmann.com/product-pdf/4016032501855?PL=en"
        }
      },
      {
        name: "VOP MC4 Solar Connector Kit",
        type: "Male and Female Solar PV Connector",
        description:
          "A photovoltaic connector kit designed for compatible solar cables, with weather-resistant connector housings.",
        specs: [
          "Male and female connector pair",
          "Supports 2.5mm² to 6mm² cables",
          "Tinned copper contacts",
          "PPO connector housing",
          "IP68 protection rating"
        ],
        applications:
          "Solar PV cable connector applications with verified electrical and mechanical compatibility.",
        product: {
          manufacturer: "VOP Cables",
          model: "MC4 Solar Connector Kit",
          series: "Photovoltaic Accessories",
          technology: "MC4 PV Connector",
          specifications: [
            ["Rated Voltage", "1500 V"],
            ["Maximum Rated Current", "30 A (2.5–6 mm² cable)"],
            ["Compatible Cable Size", "2.5–6 mm²"],
            ["Cable Crimping Diameter", "4.5–7.2 mm"],
            ["Housing Material", "Polyphenylene Oxide (PPO)"],
            ["Contact Material", "Tinned Copper"],
            ["Protection Rating", "IP68"],
            ["Operating Temperature", "-40°C to +100°C"],
            ["Contact Resistance", "≤0.5 mΩ"],
            ["Pin Dimension", "4.0 mm"],
            ["Flame Class", "UL94V-0"],
            ["Protection Class", "Class II"],
            ["Pollution Degree", "II"],
            ["Withdrawal Force", ">50 N"]
          ],
          datasheetUrl:
            "https://vopcables.com/wp-content/uploads/2021/03/MC4-Solar-25-6-Technical_LR-ENG.pdf"
        }
      }
    ]
  },
  {
    id: "mounting",
    name: "Mounting Structures",
    icon: "🏗️",
    description: "Explore structures used to support solar panels.",
    items: [
      {
        name: "Rooftop Mount",
        type: "Mounting Structure",
        description: "Supports panels installed on suitable rooftops.",
        specs: [
          "Roof compatibility",
          "Structural strength",
          "Weather resistance"
        ],
        applications: "Suitable rooftop photovoltaic installations."
      },
      {
        name: "Ground Mount",
        type: "Mounting Structure",
        description: "Supports solar panels installed on the ground.",
        specs: [
          "Ground installation",
          "Structural support",
          "Panel orientation"
        ],
        applications: "Ground-mounted solar installations."
      },
      {
        name: "K2 Systems Dome 6",
        type: "Flat Roof Solar Mounting System",
        description:
          "A modular aerodynamic mounting solution for photovoltaic modules on compatible flat roofs.",
        specs: [
          "D-Dome and S-Dome system variants",
          "Available inclination variants: 7°, 10° and 15°",
          "Aluminium mounting components",
          "EPDM protective mat",
          "Designed for compatible framed solar modules"
        ],
        applications:
          "Flat-roof photovoltaic installations with compatible roof structures and approved modules.",
        product: {
          manufacturer: "K2 Systems",
          model: "Dome 6",
          series: "D-Dome 6 / S-Dome 6",
          technology: "Aerodynamic Flat Roof Mounting System",
          specifications: [
            ["System Type", "Flat Roof Mounting System"],
            ["Roof Application", "Flat roofs below 10°"],
            ["D-Dome Inclination", "7° / 10° / 15°"],
            ["S-Dome Inclination", "10° / 15°"],
            ["D-Dome Module Length", "1448–2500 mm"],
            ["D-Dome Module Width", "900–1400 mm"],
            ["S-Dome Module Length", "1448–2390 mm"],
            ["S-Dome Module Width", "950–1170 mm"],
            ["Compatible Module Frame Height", "30–50 mm"],
            ["Minimum Roof Edge Distance", "600 mm"],
            ["D-Dome Xpress Base Rail", "Maximum 16 m"],
            ["S-Dome Xpress Base Rail", "Maximum 15 m"],
            ["Classic Base Rail", "Maximum 12 m"],
            ["Aluminium Components", "EN AW-6063 T66 / AW-6082 T6"],
            ["Protective Mat", "EPDM"],
            ["Small Parts", "Stainless Steel 1.4301 A2-70"],
            ["Windbreaker", "Magnelis (where applicable)"]
          ],
          datasheetUrl:
            "https://catalogue.k2-systems.com/mounting-systems/flat-roof-systems/k2-dome-6-system/"
        }
      }
    ]
  }
];

/* =================================
   TECHNICAL SPECIFICATION FIELDS
================================= */

const COMPONENT_SPEC_FIELDS = {
  panels: [
    ["Rated Power", "W"],
    ["Maximum Power Voltage (Vmp)", "V"],
    ["Maximum Power Current (Imp)", "A"],
    ["Open Circuit Voltage (Voc)", "V"],
    ["Short Circuit Current (Isc)", "A"],
    ["Module Efficiency", "%"],
    ["Maximum System Voltage", "V"],
    ["Power Tolerance", "W / %"],
    ["Temperature Coefficient (Pmax)", "% / °C"]
  ],

  batteries: [
    ["Battery Chemistry", "Manufacturer specification"],
    ["Nominal Voltage", "V"],
    ["Rated Capacity", "Ah"],
    ["Nominal Energy", "kWh"],
    ["Maximum Charging Current", "A"],
    ["Maximum Discharging Current", "A"],
    ["Depth of Discharge (DoD)", "%"],
    ["Cycle Life", "Manufacturer rated cycles"],
    ["Battery Management System", "Product specification"]
  ],

  inverters: [
    ["Rated Output Power", "W / kW"],
    ["Maximum PV Input Power", "W"],
    ["Maximum PV Input Voltage", "V"],
    ["MPPT Operating Voltage Range", "V"],
    ["Maximum PV Input Current", "A"],
    ["DC Input Voltage Range", "V"],
    ["AC Output Voltage", "V"],
    ["Output Frequency", "Hz"],
    ["Conversion Efficiency", "%"],
    ["Output Phase", "Single / Three phase"]
  ],

  controllers: [
    ["Controller Type", "MPPT / PWM"],
    ["Maximum PV Input Voltage", "V"],
    ["Maximum PV Short Circuit Current", "A"],
    ["Rated Charging Current", "A"],
    ["Supported Battery Voltage", "V"],
    ["Maximum PV Power", "W"],
    ["Conversion Efficiency", "%"]
  ],

  protection: [
    ["Device Type", "Product specification"],
    ["Number of Poles", "1P / 2P / 3P / 4P"],
    ["Rated Voltage", "V"],
    ["Rated Current", "A"],
    ["Breaking Capacity", "Manufacturer rating"],
    ["Trip Curve", "B / C / D / Other"],
    ["Protection Standard", "Manufacturer specification"],
    ["Protection Rating", "IP rating"]
  ],

  cables: [
    ["Conductor Material", "Copper / Aluminium / Other"],
    ["Cable Cross Section", "mm²"],
    ["Rated Voltage", "V"],
    ["Rated Current", "A"],
    ["Operating Temperature", "°C"],
    ["Insulation Material", "Manufacturer specification"],
    ["Connector Compatibility", "Manufacturer specification"]
  ],

  mounting: [
    ["Mounting Type", "Roof / Ground"],
    ["Material", "Aluminium / Steel / Other"],
    ["Compatible Panel Dimensions", "mm"],
    ["Tilt Angle", "Degrees"],
    ["Maximum Wind Load", "Manufacturer rating"],
    ["Corrosion Protection", "Manufacturer specification"],
    ["Roof Compatibility", "Manufacturer specification"]
  ]
};

/* =================================
   SAVED PLAN
================================= */

const STORAGE_KEY = "solar-guide-plan";

const DEFAULT_SETTINGS = {
  backup_hours: 8,
  peak_sun_hours: 5,
  electricity_rate: "",
  system_cost: "",
  grid_available: true
};

// On phones the side panels cover the page, so they start closed.
const isPhone = () => window.matchMedia("(max-width: 760px)").matches;

function loadPlan() {
  try {
    const plan = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};

    return {
      appliances: Array.isArray(plan.appliances) ? plan.appliances : [],
      settings: { ...DEFAULT_SETTINGS, ...plan.settings }
    };
  } catch {
    return { appliances: [], settings: DEFAULT_SETTINGS };
  }
}

/* =================================
   MAIN APPLICATION
================================= */

function App() {
  const [active, setActive] = useState("Overview");
  const [navOpen, setNavOpen] = useState(() => !isPhone());
  const [assistantOpen, setAssistantOpen] = useState(
    () => !isPhone()
  );

  const [catalog, setCatalog] = useState([]);
  const [appliances, setAppliances] = useState(
    () => loadPlan().appliances
  );
  const [settings, setSettings] = useState(
    () => loadPlan().settings
  );

  const [result, setResult] = useState(null);
  const [solarResult, setSolarResult] = useState(null);
  const [multiAgentResult, setMultiAgentResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [error, setError] = useState("");

  // undefined = checking, null = backend not reachable
  const [health, setHealth] = useState(undefined);

  const [componentSearch, setComponentSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedComponent, setSelectedComponent] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ appliances, settings })
      );
    } catch {
      // Storage can be blocked; the app still works without saving.
    }
  }, [appliances, settings]);

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch(`${API}/health`);
        setHealth(response.ok ? await response.json() : null);
      } catch {
        setHealth(null);
      }
    }

    checkHealth();
    const timer = setInterval(checkHealth, 30000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function loadCatalog() {
      try {
        setCatalogLoading(true);

        const response = await fetch(`${API}/load/catalog`);

        if (!response.ok) {
          throw new Error("Could not load appliance catalog.");
        }

        const data = await response.json();

        setCatalog(
          Array.isArray(data.appliances) ? data.appliances : []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setCatalogLoading(false);
      }
    }

    loadCatalog();
  }, []);

  function resetResults() {
    setResult(null);
    setSolarResult(null);
    setMultiAgentResult(null);
    setError("");
  }

  function openComponents() {
    setActive("Components");
    setComponentSearch("");
    setSelectedCategory(null);
    setSelectedComponent(null);
  }

  function addAppliance() {
    if (!catalog.length) {
      setError("No appliances available.");
      return;
    }

    const first = catalog[0];

    setAppliances((previous) => [
      ...previous,
      {
        rowId: crypto.randomUUID(),
        catalogId: first.id,
        name: first.name,
        watts: Number(first.default_watts ?? first.watts ?? 0),
        quantity: 1,
        hours_per_day: 5
      }
    ]);

    resetResults();
  }

  function addFromAi(items) {
    setAppliances((previous) => [
      ...previous,
      ...items.map((item) => ({
        ...item,
        rowId: crypto.randomUUID(),
        catalogId: "custom"
      }))
    ]);

    resetResults();
  }

  function updateSetting(field, value) {
    setSettings((previous) => ({ ...previous, [field]: value }));
    resetResults();
  }

  function selectAppliance(rowId, catalogId) {
    if (catalogId === "custom") {
      setAppliances((previous) =>
        previous.map((item) =>
          item.rowId === rowId
            ? { ...item, catalogId, name: "" }
            : item
        )
      );
      resetResults();
      return;
    }

    const selected = catalog.find(
      (item) => String(item.id) === String(catalogId)
    );

    if (!selected) return;

    setAppliances((previous) =>
      previous.map((item) =>
        item.rowId === rowId
          ? {
              ...item,
              catalogId: selected.id,
              name: selected.name,
              watts: Number(
                selected.default_watts ?? selected.watts ?? 0
              )
            }
          : item
      )
    );

    resetResults();
  }

  function updateAppliance(rowId, field, value) {
    setAppliances((previous) =>
      previous.map((item) =>
        item.rowId === rowId
          ? { ...item, [field]: value }
          : item
      )
    );

    setResult(null);
    setSolarResult(null);
    setMultiAgentResult(null);
  }

  function removeAppliance(rowId) {
    setAppliances((previous) =>
      previous.filter((item) => item.rowId !== rowId)
    );

    resetResults();
  }

  async function calculateLoad() {
    if (!appliances.length) {
      setError("Please add at least one appliance.");
      return;
    }

    const invalid = appliances.some(
      (item) =>
        !item.name.trim() ||
        !Number.isFinite(Number(item.watts)) ||
        Number(item.watts) <= 0 ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        !Number.isFinite(Number(item.hours_per_day)) ||
        Number(item.hours_per_day) < 0 ||
        Number(item.hours_per_day) > 24
    );

    if (invalid) {
      setError("Please check appliance name, watts, quantity and hours.");
      return;
    }

    const backupHours = Number(settings.backup_hours);
    const sunHours = Number(settings.peak_sun_hours);

    if (
      !(backupHours > 0 && backupHours <= 48) ||
      !(sunHours >= 1 && sunHours <= 7.5) ||
      Number(settings.electricity_rate) < 0 ||
      Number(settings.system_cost) < 0
    ) {
      setError(
        "Backup must be up to 48 hours, sun hours 1 to 7.5, and prices positive."
      );
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setSolarResult(null);
    setMultiAgentResult(null);

    try {
      const response = await fetch(
        `${API}/orchestrator/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            appliances: appliances.map((item) => ({
              name: item.name,
              watts: Number(item.watts),
              quantity: Number(item.quantity),
              hours_per_day: Number(item.hours_per_day)
            })),
            backup_hours: backupHours,
            peak_sun_hours: sunHours,
            electricity_rate: Number(settings.electricity_rate) || null,
            system_cost: Number(settings.system_cost) || null,
            sunlight_percent: 100,
            battery_soc_percent: 50,
            grid_available: settings.grid_available
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Multi-agent analysis failed."
        );
      }

      const loadAnalysis = data.load_analysis || {};
      const solarAnalysis = data.solar_analysis || {};
      const batteryAnalysis = data.battery_analysis || {};
      const inverterAnalysis = data.inverter_analysis || {};

      const loadSummary =
        loadAnalysis.summary ||
        loadAnalysis.analysis?.summary ||
        {};

      const explanation =
        data.ai_explanation?.explanation ||
        "AI explanation is not available.";

      setResult({
        analysis: {
          summary: loadSummary
        },
        ai_explanation: explanation
      });

      const battery = {
        ...(solarAnalysis.battery || {}),
        backup_hours:
          batteryAnalysis.backup_hours ??
          solarAnalysis.battery?.backup_hours,
        backup_energy_kwh:
          batteryAnalysis.backup_energy_kwh ??
          solarAnalysis.battery?.backup_energy_kwh,
        estimated_capacity_kwh:
          batteryAnalysis.recommended_battery_capacity_kwh ??
          solarAnalysis.battery?.estimated_capacity_kwh
      };

      const inverter = {
        ...(solarAnalysis.inverter || {}),
        recommended_capacity_kw:
          inverterAnalysis.recommended_capacity_kw ??
          solarAnalysis.inverter?.recommended_capacity_kw
      };

      setSolarResult({
        ...solarAnalysis,
        battery,
        inverter
      });

      setMultiAgentResult(data);

    } catch (err) {
      console.error("Solar Analysis Error:", err);

      setError(
        err.message || "Unable to connect to backend."
      );
    } finally {
      setLoading(false);
    }
  }

  const summary = result?.analysis?.summary || {};

  const solar = solarResult?.solar || {};
  const battery = solarResult?.battery || {};
  const inverter = solarResult?.inverter || {};

  const energyFlow =
    multiAgentResult?.energy_flow_analysis?.energy_flow || {};

  const energySolar = energyFlow.solar || {};
  const energyLoad = energyFlow.load || {};
  const energyBattery = energyFlow.battery || {};

  const solarGeneration =
    energySolar.generation_watts ?? 0;

  const solarToHome =
    energySolar.solar_to_load_watts ?? 0;

  const batteryCharging =
    energySolar.battery_charge_watts ?? 0;

  const gridImport =
    energyLoad.grid_import_watts ?? 0;

  const batterySOC =
    energyBattery.current_soc_percent ?? 0;

  const day = multiAgentResult?.daily_simulation;
  const savings = multiAgentResult?.savings;

  const assistantContext = {
    current_page: active,

    appliances: appliances.map((item) => ({
      name: item.name,
      watts: Number(item.watts),
      quantity: Number(item.quantity),
      hours_per_day: Number(item.hours_per_day)
    })),

    load_summary: summary,
    solar_recommendation: solarResult,
    multi_agent_analysis: multiAgentResult
  };

  // The system calculated by the user, for the 3D workspace.
  const calculatedSystem =
    solar.installed_capacity_kw && battery.estimated_capacity_kwh
      ? {
          panelCount: solar.number_of_panels,
          panelCapacityWatts: Math.round(
            solar.installed_capacity_kw * 1000
          ),
          batteryCapacityKwh: battery.estimated_capacity_kwh,
          loadWatts: summary.estimated_peak_load_watts
        }
      : null;

  const agentNames = {
    load_agent: "Load Agent",
    solar_agent: "Solar Agent",
    battery_agent: "Battery Agent",
    inverter_agent: "Inverter Agent",
    energy_flow_agent: "Energy Flow Agent",
    explanation_agent: "Explanation Agent"
  };

  return (
    <div
      className={`app ${!navOpen ? "nav-collapsed" : ""} ${
        !assistantOpen ? "assistant-collapsed" : ""
      }`}
    >
      {navOpen && (
        <aside className="sidebar">
          <h2>☀ Solar Guide AI</h2>

          <p className="sidebar-label">WORKSPACE</p>

          {[
            "Overview",
            "Solar Calculator",
            "System Design",
            "Components",
            "Reports"
          ].map((item) => (
            <button
              key={item}
              className={
                active === item ? "nav-item active" : "nav-item"
              }
              onClick={() => {
                if (item === "Components") {
                  openComponents();
                } else {
                  setActive(item);
                }

                if (isPhone()) setNavOpen(false);
              }}
            >
              {item}
            </button>
          ))}

        </aside>
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="panel-toggle"
              onClick={() => setNavOpen((value) => !value)}
              title="Toggle navigation"
              aria-label="Toggle navigation"
            >
              ☰
            </button>

            <div>
              <p>WORKSPACE / {active.toUpperCase()}</p>
              <h1>{active}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <span
              className={`status ${health === null ? "offline" : ""}`}
            >
              ●{" "}
              {health === undefined
                ? "Checking..."
                : health
                  ? "Backend Online"
                  : "Backend Offline"}
            </span>

            <button
              className="panel-toggle"
              onClick={() => setAssistantOpen((value) => !value)}
              title="Toggle AI Assistant"
              aria-label="Toggle AI Assistant"
            >
              ☰
            </button>
          </div>
        </header>

        {/* OVERVIEW */}

        {active === "Overview" && (
          <section className="overview-page">
            <div className="welcome">
              <h2>Welcome to Solar Guide AI</h2>

              <p>
                Your workspace for planning, designing and
                understanding a solar energy system.
              </p>

              <button
                onClick={() => setActive("Solar Calculator")}
              >
                Start Solar Calculation →
              </button>
            </div>

            {result && day && (
              <>
                <h2 className="overview-title">Your system</h2>
                <div className="result-grid">
                  <div className="result-card">
                    <span>Solar Panels</span>
                    <strong>
                      {solar.number_of_panels} ({solar.installed_capacity_kw} kW)
                    </strong>
                  </div>
                  <div className="result-card">
                    <span>Battery</span>
                    <strong>{battery.estimated_capacity_kwh} kWh</strong>
                  </div>
                  <div className="result-card">
                    <span>Inverter</span>
                    <strong>{inverter.recommended_capacity_kw} kW</strong>
                  </div>
                  <div className="result-card">
                    <span>Energy From Solar</span>
                    <strong>{day.totals.solar_share_percent}%</strong>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {/* SOLAR CALCULATOR */}

        {active === "Solar Calculator" && (
          <section className="calculator">
            <div className="section-heading">
              <div>
                <h2>Home Load Analysis</h2>
                <p>
                  Add appliances to calculate electricity consumption.
                </p>
              </div>

              <button
                onClick={addAppliance}
                disabled={catalogLoading || catalog.length === 0}
              >
                + Add Appliance
              </button>
            </div>

            {health?.gemini_configured === false ? (
              <p className="ai-off">
                AI features are turned off. You can add appliances by hand.
              </p>
            ) : (
              <AiApplianceInput onAdd={addFromAi} />
            )}

            {catalogLoading && (
              <p>Loading appliance catalog...</p>
            )}

            {!catalogLoading && catalog.length === 0 && (
              <p className="error-message">
                Appliance catalog is empty. Check backend.
              </p>
            )}

            {appliances.map((item) => (
              <div className="appliance-row" key={item.rowId}>
                <div className="field">
                  <label>Appliance</label>

                  <select
                    value={String(item.catalogId)}
                    onChange={(e) =>
                      selectAppliance(item.rowId, e.target.value)
                    }
                  >
                    {catalog.map((option) => (
                      <option
                        key={option.id}
                        value={String(option.id)}
                      >
                        {option.name}
                      </option>
                    ))}
                    <option value="custom">Other (type name)</option>
                  </select>

                  {item.catalogId === "custom" && (
                    <input
                      aria-label="Appliance name"
                      placeholder="Appliance name"
                      maxLength={100}
                      value={item.name}
                      onChange={(e) =>
                        updateAppliance(item.rowId, "name", e.target.value)
                      }
                    />
                  )}
                </div>

                <div className="field">
                  <label>Watts</label>

                  <input
                    type="number"
                    min="1"
                    value={item.watts}
                    onChange={(e) =>
                      updateAppliance(
                        item.rowId,
                        "watts",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="field">
                  <label>Quantity</label>

                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateAppliance(
                        item.rowId,
                        "quantity",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="field">
                  <label>Hours / Day</label>

                  <input
                    type="number"
                    min="0"
                    max="24"
                    step="0.5"
                    value={item.hours_per_day}
                    onChange={(e) =>
                      updateAppliance(
                        item.rowId,
                        "hours_per_day",
                        e.target.value
                      )
                    }
                  />
                </div>

                <button
                  className="remove-button"
                  onClick={() => removeAppliance(item.rowId)}
                >
                  Remove
                </button>
              </div>
            ))}

            {appliances.length === 0 && !catalogLoading && (
              <div className="empty-state">
                <h3>No appliances added</h3>
                <p>Start by adding your home appliances.</p>
              </div>
            )}

            <h3 className="settings-title">System settings</h3>

            <div className="settings-grid">
              {[
                ["backup_hours", "Backup hours", 1, 48, "1"],
                ["peak_sun_hours", "Peak sun hours / day", 1, 7.5, "0.1"],
                ["electricity_rate", "Price per unit (kWh)", 0, null, "any"],
                ["system_cost", "Total system cost", 0, null, "any"]
              ].map(([field, label, min, max, step]) => (
                <div className="field" key={field}>
                  <label htmlFor={field}>{label}</label>
                  <input
                    id={field}
                    type="number"
                    min={min}
                    max={max ?? undefined}
                    step={step}
                    placeholder={min === 0 ? "Optional" : undefined}
                    value={settings[field]}
                    onChange={(e) => updateSetting(field, e.target.value)}
                  />
                </div>
              ))}

              <label className="settings-check">
                <input
                  type="checkbox"
                  checked={settings.grid_available}
                  onChange={(e) =>
                    updateSetting("grid_available", e.target.checked)
                  }
                />
                Grid electricity available
              </label>
            </div>

            <p className="settings-hint">
              Uncheck the grid to test load shedding or an off-grid home.
              Use the same currency for both prices.
            </p>

            <button
              className="calculate-button"
              onClick={calculateLoad}
              disabled={loading || appliances.length === 0}
            >
              {loading
                ? "Running analysis..."
                : "Calculate Load & Solar System"}
            </button>

            {error && (
              <p className="error-message">{error}</p>
            )}

            {result && (
              <div className="results">
                <h2>Electricity Load Results</h2>

                {multiAgentResult?.agents && (
                  <div className="ai-explanation">
                    <h3>Multi-Agent System</h3>

                    <p>
                      Six specialized agents processed your
                      solar system analysis.
                    </p>

                    <div className="result-grid">
                      {Object.entries(multiAgentResult.agents).map(
                        ([agent, status]) => (
                          <div className="result-card" key={agent}>
                            <span>{agentNames[agent] || agent}</span>

                            <strong>
                              {status === "completed" ||
                              status === "success"
                                ? "Completed"
                                : status}
                            </strong>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                <div className="result-grid">
                  <div className="result-card">
                    <span>Connected Load</span>
                    <strong>
                      {summary.connected_load_watts ?? "--"} W
                    </strong>
                  </div>

                  <div className="result-card">
                    <span>Peak Load</span>
                    <strong>
                      {summary.estimated_peak_load_watts ?? "--"} W
                    </strong>
                  </div>

                  <div className="result-card">
                    <span>Daily Consumption</span>
                    <strong>
                      {summary.daily_energy_kwh ?? "--"} kWh
                    </strong>
                  </div>

                  <div className="result-card">
                    <span>Monthly Consumption</span>
                    <strong>
                      {summary.monthly_energy_kwh ?? "--"} kWh
                    </strong>
                  </div>
                </div>

                {solarResult && (
                  <div className="results solar-results">
                    <h2>☀ Solar System Recommendation</h2>

                    <p>
                      Estimated system based on your
                      calculated electricity load.
                    </p>

                    <div className="result-grid">
                      <div className="result-card">
                        <span>Required Solar Capacity</span>
                        <strong>
                          {solar.required_capacity_kw ?? "--"} kW
                        </strong>
                      </div>

                      <div className="result-card">
                        <span>Recommended Panels</span>
                        <strong>
                          {solar.number_of_panels ?? "--"} Panels
                        </strong>
                        <small>
                          {solar.panel_wattage ?? "--"} W each
                        </small>
                      </div>

                      <div className="result-card">
                        <span>Installed Capacity</span>
                        <strong>
                          {solar.installed_capacity_kw ?? "--"} kW
                        </strong>
                      </div>

                      <div className="result-card">
                        <span>Daily Solar Generation</span>
                        <strong>
                          {solar.estimated_daily_generation_kwh ?? "--"} kWh
                        </strong>
                      </div>

                      <div className="result-card">
                        <span>Battery Capacity</span>
                        <strong>
                          {battery.estimated_capacity_kwh ?? "--"} kWh
                        </strong>
                      </div>

                      <div className="result-card">
                        <span>Inverter Estimate</span>
                        <strong>
                          {inverter.recommended_capacity_kw ?? "--"} kW
                        </strong>
                      </div>
                    </div>

                    <div className="ai-explanation">
                      <h3>Battery Backup</h3>

                      <p>
                        {battery.backup_hours ?? "--"} hours backup
                        {" · "}
                        {battery.backup_energy_kwh ?? "--"} kWh backup energy
                      </p>
                    </div>

                    {solarResult.warning && (
                      <p className="error-message">
                        Engineering note: {solarResult.warning}
                      </p>
                    )}
                  </div>
                )}

                {day && (
                  <div className="results">
                    <h2>Typical Day (24 Hours)</h2>

                    <div className="result-grid">
                      <div className="result-card">
                        <span>Energy From Solar</span>
                        <strong>{day.totals.solar_share_percent}%</strong>
                      </div>
                      <div className="result-card">
                        <span>Bought From Grid</span>
                        <strong>{day.totals.grid_import_kwh} kWh</strong>
                      </div>
                      <div className="result-card">
                        <span>
                          {settings.grid_available
                            ? "Sent To Grid"
                            : "Unused Solar"}
                        </span>
                        <strong>
                          {settings.grid_available
                            ? day.totals.grid_export_kwh
                            : day.totals.curtailed_kwh}{" "}
                          kWh
                        </strong>
                      </div>
                    </div>

                    {day.totals.unserved_kwh > 0 && (
                      <p className="error-message">
                        Without the grid, {day.totals.unserved_kwh} kWh per day
                        is not covered. Try more backup hours, a lower sun-hours
                        value (this adds panels) or less usage.
                      </p>
                    )}

                    <DayChart hours={day.hours} />

                    <p>
                      <small>{day.assumptions.join(" ")}</small>
                    </p>
                  </div>
                )}

                {savings && (
                  <div className="results">
                    <h2>Estimated Savings</h2>

                    <div className="result-grid">
                      <div className="result-card">
                        <span>Per Month</span>
                        <strong>
                          {savings.monthly_savings.toLocaleString()}
                        </strong>
                      </div>
                      <div className="result-card">
                        <span>Per Year</span>
                        <strong>
                          {savings.yearly_savings.toLocaleString()}
                        </strong>
                      </div>
                      {savings.payback_years !== null && (
                        <div className="result-card">
                          <span>System Pays Back In</span>
                          <strong>{savings.payback_years} years</strong>
                        </div>
                      )}
                    </div>

                    <p>
                      <small>{savings.note}</small>
                    </p>
                  </div>
                )}

                {multiAgentResult?.energy_flow_analysis && (
                  <div className="results">
                    <h2>Energy Flow Analysis</h2>

                    <div className="result-grid">
                      <div className="result-card">
                        <span>Solar Generation</span>
                        <strong>{solarGeneration} W</strong>
                      </div>

                      <div className="result-card">
                        <span>Solar to Home</span>
                        <strong>{solarToHome} W</strong>
                      </div>

                      <div className="result-card">
                        <span>Battery Charging</span>
                        <strong>{batteryCharging} W</strong>
                      </div>

                      <div className="result-card">
                        <span>Grid Import</span>
                        <strong>{gridImport} W</strong>
                      </div>

                      <div className="result-card">
                        <span>Grid Export</span>
                        <strong>
                          {energySolar.grid_export_watts ?? 0} W
                        </strong>
                      </div>

                      <div className="result-card">
                        <span>Battery Charge Level</span>
                        <strong>{batterySOC}%</strong>
                      </div>

                      <div className="result-card">
                        <span>Energy Flow Status</span>
                        <strong>
                          {(energyFlow.status || "unknown").replaceAll(
                            "_",
                            " "
                          )}
                        </strong>
                      </div>
                    </div>

                    <p>
                      <small>
                        Simulation duration:{" "}
                        {energyFlow.simulation_minutes ?? "--"} minutes.
                        This is an educational estimate, not a live
                        hardware measurement.
                      </small>
                    </p>
                  </div>
                )}

                <div className="ai-explanation">
                  <h3>✦ AI System Explanation</h3>

                  <div className="markdown-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {String(
                        result?.ai_explanation ||
                        "AI explanation is not available."
                      )}
                    </ReactMarkdown>
                  </div>
                </div>

                <p>
                  <small>
                    These are preliminary estimates, not final
                    equipment purchase specifications. Professional
                    verification is required.
                  </small>
                </p>
              </div>
            )}
          </section>
        )}

        {/* 3D SYSTEM DESIGN */}

        {active === "System Design" && (
          <Suspense
            fallback={
              <div className="empty-state">
                <h3>Loading 3D Solar Workspace...</h3>
                <p>Preparing the 3D environment.</p>
              </div>
            }
          >
            <SolarWorkspace system={calculatedSystem} />
          </Suspense>
        )}

        {/* COMPONENTS LIBRARY */}

        {active === "Components" && (
          <section className="components-workspace">

            {!selectedCategory ? (
              <>
                <div className="components-header">
                  <div>
                    <h2>Solar Components Library</h2>
                    <p>
                      Explore the technologies and equipment
                      used in solar energy systems.
                    </p>
                  </div>
                </div>

                <div className="components-toolbar">
                  <input
                    className="components-search"
                    type="search"
                    placeholder="Search solar components..."
                    value={componentSearch}
                    onChange={(e) =>
                      setComponentSearch(e.target.value)
                    }
                  />

                  <span className="components-count">
                    {
                      COMPONENT_CATEGORIES.filter((category) =>
                        `${category.name} ${category.description}`
                          .toLowerCase()
                          .includes(componentSearch.toLowerCase())
                      ).length
                    } categories
                  </span>
                </div>

                <div className="components-grid">
                  {COMPONENT_CATEGORIES
                    .filter((category) =>
                      `${category.name} ${category.description}`
                        .toLowerCase()
                        .includes(componentSearch.toLowerCase())
                    )
                    .map((category) => (
                      <div
                        className="component-card"
                        key={category.id}
                      >
                        <div className="component-icon">
                          {category.icon}
                        </div>

                        <h3>{category.name}</h3>

                        <p>{category.description}</p>

                        <div className="component-card-footer">
                          <span>
                            {category.items.length} components
                          </span>

                          <button
                            onClick={() => {
                              setSelectedCategory(category);
                              setSelectedComponent(null);
                            }}
                          >
                            Explore →
                          </button>
                        </div>
                      </div>
                    ))}
                </div>

                {COMPONENT_CATEGORIES.filter((category) =>
                  `${category.name} ${category.description}`
                    .toLowerCase()
                    .includes(componentSearch.toLowerCase())
                ).length === 0 && (
                  <div className="components-empty">
                    <h3>No components found</h3>
                    <p>Try another search term.</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <button
                  className="components-back"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedComponent(null);
                  }}
                >
                  ← Back to Components
                </button>

                {!selectedComponent ? (
                  <>
                    <div className="components-header">
                      <div className="component-detail-heading">
                        <span className="component-detail-icon">
                          {selectedCategory.icon}
                        </span>

                        <div>
                          <h2>{selectedCategory.name}</h2>
                          <p>{selectedCategory.description}</p>
                        </div>
                      </div>
                    </div>

                    <div className="components-toolbar">
                      <input
                        className="components-search"
                        type="search"
                        placeholder={`Search ${selectedCategory.name.toLowerCase()}...`}
                        value={componentSearch}
                        onChange={(e) =>
                          setComponentSearch(e.target.value)
                        }
                      />
                    </div>

                    <div className="component-details-grid">
                      {selectedCategory.items
                        .filter((item) =>
                          `${item.name} ${item.type} ${item.description}`
                            .toLowerCase()
                            .includes(componentSearch.toLowerCase())
                        )
                        .map((item) => (
                          <article
                            className="component-detail-card"
                            key={item.name}
                          >
                            <span className="component-type">
                              {item.type}
                            </span>

                            <h3>{item.name}</h3>

                            <p>{item.description}</p>

                            <button
                              className="component-open-button"
                              onClick={() =>
                                setSelectedComponent(item)
                              }
                            >
                              View Details →
                            </button>
                          </article>
                        ))}
                    </div>

                    {selectedCategory.items.filter((item) =>
                      `${item.name} ${item.type} ${item.description}`
                        .toLowerCase()
                        .includes(componentSearch.toLowerCase())
                    ).length === 0 && (
                      <div className="components-empty">
                        No matching components found.
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      className="components-back"
                      onClick={() => setSelectedComponent(null)}
                    >
                      ← Back to {selectedCategory.name}
                    </button>

                    <div className="component-profile">
                      <div className="component-profile-header">
                        <div className="component-profile-icon">
                          {selectedCategory.icon}
                        </div>

                        <div>
                          <span className="component-type">
                            {selectedComponent.type}
                          </span>

                          <h2>{selectedComponent.name}</h2>

                          <p>{selectedComponent.description}</p>
                          {selectedComponent.product && (
  <div className="product-meta">
    <p>
      <strong>Manufacturer:</strong>{" "}
      {selectedComponent.product.manufacturer}
    </p>

    <p>
      <strong>Model:</strong>{" "}
      {selectedComponent.product.model}
    </p>

    <p>
      <strong>Series:</strong>{" "}
      {selectedComponent.product.series}
    </p>

    <p>
      <strong>Technology:</strong>{" "}
      {selectedComponent.product.technology}
    </p>
  </div>
)}
                        </div>
                      </div>

                      <div className="component-profile-grid">
                        <div className="component-profile-section">
                          <h3>Overview</h3>

                          <p>{selectedComponent.description}</p>
                        </div>

                        <div className="component-profile-section">
                          <h3>Working Principle</h3>

                          <p>
                            This component performs its intended
                            function as part of a compatible solar
                            energy system. Its operation depends on
                            its design and manufacturer specifications.
                          </p>
                        </div>

                        <div className="component-profile-section">
                          <h3>Key Features</h3>

                          <ul>
                            {selectedComponent.specs.map((spec) => (
                              <li key={spec}>{spec}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="component-profile-section">
                          <h3>Technical Specifications</h3>

                          {selectedComponent.product ? (
                            <>
                              <div className="spec-list">
                                {selectedComponent.product.specifications.map(
                                  ([name, value]) => (
                                    <div className="spec-row" key={name}>
                                      <span>{name}</span>
                                      <strong>{value}</strong>
                                    </div>
                                  )
                                )}
                              </div>

                              {selectedComponent.product.testCondition && (
                                <p>
                                  <strong>Test Conditions:</strong>{" "}
                                  {selectedComponent.product.testCondition}
                                </p>
                              )}

                              <p className="spec-disclaimer">
                                Specifications are for the exact model listed
                                above. Always check the latest manufacturer
                                documentation.
                              </p>

                              <a
                                href={selectedComponent.product.datasheetUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View Manufacturer Documentation →
                              </a>
                            </>
                          ) : (
                            <>
                              <div className="spec-list">
                                {(COMPONENT_SPEC_FIELDS[selectedCategory.id] || [])
                                  .map(([name, unit]) => (
                                    <div className="spec-row" key={name}>
                                      <span>{name} ({unit})</span>
                                      <strong>Not provided</strong>
                                    </div>
                                  ))}
                              </div>

                              <p className="spec-disclaimer">
                                Values are not populated yet. Confirm actual
                                ratings using the exact product manufacturer's
                                datasheet.
                              </p>
                            </>
                          )}
                        </div>

                        {selectedComponent.product && (
                          <>
                            {selectedComponent.product.advancedTechnology?.length > 0 && (
                              <div className="component-profile-section">
                                <h3>Advanced Technology</h3>
                                <ul>
                                  {selectedComponent.product.advancedTechnology.map(
                                    (item) => <li key={item}>{item}</li>
                                  )}
                                </ul>
                              </div>
                            )}

                            {[
                              ["Mechanical Specifications", "mechanicalSpecifications"],
                              ["Warranty & Degradation", "warranty"],
                              ["Temperature Characteristics", "temperatureCoefficients"],
                              ["System Limits", "systemLimits"]
                            ].map(([heading, field]) =>
                              selectedComponent.product[field]?.length > 0 && (
                                <div className="component-profile-section" key={field}>
                                  <h3>{heading}</h3>
                                  <div className="spec-list">
                                    {selectedComponent.product[field].map(
                                      ([name, value]) => (
                                        <div className="spec-row" key={name}>
                                          <span>{name}</span>
                                          <strong>{value}</strong>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>
                              )
                            )}
                          </>
                        )}

                        <div className="component-profile-section">
                          <h3>Applications</h3>

                          <p>
                            {selectedComponent.applications}
                          </p>
                        </div>

                        <div className="component-profile-section">
                          <h3>Selection Guide</h3>

                          <p>
                            Check electrical ratings, compatibility,
                            environmental conditions, manufacturer
                            documentation and applicable standards.
                            Have system selection and installation
                            verified by a qualified professional.
                          </p>
                        </div>
                      </div>

                      <div className="components-note">
                        <strong>Technical verification required</strong>

                        <p>
                          This is educational reference information.
                          It is not a product datasheet or installation
                          instruction. Actual electrical specifications
                          must be verified from the exact manufacturer's
                          documentation.
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </section>
        )}

        {/* REPORTS */}

        {active === "Reports" && (
          <Report
            appliances={appliances}
            summary={summary}
            solar={solar}
            battery={battery}
            inverter={inverter}
            explanation={
              multiAgentResult?.ai_explanation?.status === "success"
                ? result?.ai_explanation
                : null
            }
            day={day}
            savings={savings}
            ready={Boolean(result)}
            onStart={() => setActive("Solar Calculator")}
          />
        )}
      </main>

      {assistantOpen && (
        <Assistant
          solarContext={assistantContext}
          health={health}
        />
      )}
    </div>
  );
}

export default App;
