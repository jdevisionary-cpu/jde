import type {
  JDEInventoryItem,
  JDEPurchaseOrder,
  JDESalesOrder,
  JDEShipment,
  JDESupplier,
} from "./jdeDb";

const supplierRows = [
  ["100001", "Apex Industrial Supply", "VEND", "USA", 12, 96.4, 98.1],
  ["100002", "Northstar Components", "VEND", "Canada", 18, 92.1, 96.8],
  ["100003", "Pacific Circuit Works", "VEND", "Taiwan", 28, 89.5, 95.2],
  ["100004", "Summit Packaging Group", "VEND", "USA", 9, 97.2, 98.8],
  ["100005", "Meridian Metals", "VEND", "Mexico", 16, 91.8, 94.7],
  ["100006", "BlueRiver Logistics Parts", "VEND", "USA", 14, 93.6, 96.1],
  ["100007", "Cedar Peak Electronics", "VEND", "Japan", 24, 95.1, 97.4],
  ["100008", "Evergreen Fasteners", "VEND", "USA", 8, 98.2, 99.1],
  ["100009", "Frontier Motion Systems", "VEND", "Germany", 22, 90.7, 94.3],
  ["100010", "Granite State Plastics", "VEND", "USA", 11, 94.8, 97.6],
  ["100011", "Harborlight Textiles", "VEND", "Vietnam", 26, 88.9, 93.8],
  ["100012", "Ironwood Industrial", "VEND", "USA", 13, 95.7, 98.2],
  ["100013", "Juniper Medical Supply", "VEND", "USA", 10, 97.6, 99.0],
  ["100014", "Keystone Battery Co.", "VEND", "South Korea", 20, 92.8, 96.5],
  ["100015", "Lakeview Precision Tools", "VEND", "USA", 15, 94.1, 97.1],
  ["100016", "Monarch Cable & Wire", "VEND", "USA", 17, 91.3, 95.4],
  ["100017", "Redwood Safety Products", "VEND", "Canada", 12, 96.9, 98.7],
  ["100018", "Silverline Optics", "VEND", "Ireland", 25, 90.2, 94.9],
  ["100019", "Timberland Bearings", "VEND", "USA", 14, 93.9, 96.2],
  ["100020", "Westgate Control Systems", "VEND", "Netherlands", 21, 92.6, 97.0],
] as const;

export const DEMO_SUPPLIERS: JDESupplier[] = supplierRows.map(
  ([id, name, type, country, leadDays, reliabilityScore, qualityScore]) => ({
    id,
    name,
    type,
    status: "active",
    country,
    leadDays,
    reliabilityScore,
    qualityScore,
  }),
);

const inactiveSupplierRows = [
  ["100021", "Pioneer Industrial Parts", "USA", 16, 86.4, 91.2],
  ["100022", "Atlas Component Supply", "Canada", 19, 88.1, 89.7],
  ["100023", "Crescent Packaging Works", "Mexico", 13, 82.5, 87.9],
  ["100024", "Orion Mechanical Group", "Germany", 23, 84.8, 90.3],
] as const;

DEMO_SUPPLIERS.push(
  ...inactiveSupplierRows.map(
    ([id, name, country, leadDays, reliabilityScore, qualityScore]) => ({
      id,
      name,
      type: "VEND",
      status: "inactive" as const,
      country,
      leadDays,
      reliabilityScore,
      qualityScore,
    }),
  ),
);

const inventoryRows = [
  ["ITM-1001", "Industrial Servo Motor", "Automation", 18, 60, 42, 42.5, 18, 1240],
  ["ITM-1002", "Control Board X4", "Electronics", 0, 40, 35, 38.2, 0, 385],
  ["ITM-1003", "Stainless Steel Fastener Kit", "Hardware", 840, 240, 180, 22.0, 38, 12.75],
  ["ITM-1004", "Packaging Film Roll", "Packaging", 1250, 300, 240, 45.0, 28, 31.5],
  ["ITM-1005", "Lithium Battery Pack 24V", "Electrical", 92, 120, 100, 18.4, 5, 218],
  ["ITM-1006", "Precision Ball Bearing", "Mechanical", 315, 160, 120, 16.8, 19, 47.25],
  ["ITM-1007", "Optical Sensor Assembly", "Electronics", 24, 80, 60, 20.0, 12, 176],
  ["ITM-1008", "Hydraulic Pump Seal", "Mechanical", 510, 100, 75, 12.0, 43, 8.9],
  ["ITM-1009", "Safety Relay Module", "Automation", 38, 90, 70, 13.5, 10, 94],
  ["ITM-1010", "Corrugated Shipping Carton", "Packaging", 4600, 900, 700, 160.0, 24, 2.4],
  ["ITM-1011", "Copper Power Cable 10m", "Electrical", 210, 180, 135, 14.0, 15, 56.75],
  ["ITM-1012", "Pneumatic Valve 1/2in", "Mechanical", 0, 55, 45, 16.0, 0, 72],
  ["ITM-1013", "PLC Expansion Unit", "Automation", 74, 100, 80, 9.5, 8, 328],
  ["ITM-1014", "Protective Face Shield", "Safety", 980, 200, 150, 34.0, 29, 14.2],
  ["ITM-1015", "Thermal Printer Head", "Electronics", 31, 70, 55, 11.0, 9, 132],
  ["ITM-1016", "Aluminum Extrusion Rail", "Hardware", 380, 140, 110, 17.5, 22, 38.6],
  ["ITM-1017", "Medical Grade Tubing", "Medical", 66, 90, 70, 12.0, 6, 24.5],
  ["ITM-1018", "Variable Frequency Drive", "Electrical", 145, 110, 85, 10.5, 14, 465],
  ["ITM-1019", "Conveyor Drive Belt", "Mechanical", 205, 100, 75, 8.5, 24, 63.8],
  ["ITM-1020", "Industrial Ethernet Switch", "Electronics", 12, 65, 50, 8.0, 2, 289],
] as const;

export const DEMO_INVENTORY: JDEInventoryItem[] = inventoryRows.map(
  ([itemCode, description, category, quantityOnHand, reorderPoint, safetyStock, averageDailyDemand, daysOfSupply, unitCost], index) => {
    const quantityReserved = Math.round(quantityOnHand * 0.12);
    const quantityAvailable = quantityOnHand - quantityReserved;
    const stockRatio = reorderPoint > 0 ? quantityAvailable / reorderPoint : 1;
    const stockoutRisk =
      quantityAvailable === 0 || stockRatio <= 0.5 || daysOfSupply <= 7
        ? "critical"
        : stockRatio <= 1 || daysOfSupply <= 14
          ? "high"
          : stockRatio <= 1.5 || daysOfSupply <= 30
            ? "medium"
            : "low";

    return {
      id: index + 1,
      itemCode,
      description,
      category,
      quantityOnHand,
      quantityReserved,
      quantityAvailable,
      reorderPoint,
      safetyStock,
      averageDailyDemand,
      daysOfSupply,
      unitCost,
      stockoutRisk,
      predictedStockoutDate: daysOfSupply
        ? new Date(Date.UTC(2026, 10, 30 + daysOfSupply)).toISOString().slice(0, 10)
        : "2026-11-30",
    };
  },
);

const purchaseOrderRows = [
  ["450001", 0, "2026-11-30", "2026-12-12", "In Progress", "280", "yellow", 42, 32, "ITM-1004"],
  ["450002", 1, "2026-11-29", "2026-12-17", "Pending", "220", "green", 15, 385, "ITM-1002"],
  ["450003", 0, "2026-11-28", "2026-12-26", "On Hold", "150", "red", 20, 176, "ITM-1007"],
  ["450004", 3, "2026-11-27", "2026-12-06", "Completed", "400", "green", 180, 2.4, "ITM-1010"],
  ["450005", 3, "2026-11-26", "2026-12-12", "In Progress", "280", "yellow", 65, 38.6, "ITM-1016"],
  ["450006", 5, "2026-11-25", "2026-12-09", "Pending", "220", "green", 28, 56.75, "ITM-1011"],
  ["450007", 0, "2026-11-24", "2026-12-18", "In Progress", "280", "yellow", 24, 94, "ITM-1009"],
  ["450008", 7, "2026-11-23", "2026-12-01", "Completed", "400", "green", 240, 8.9, "ITM-1008"],
  ["450009", 8, "2026-11-22", "2026-12-14", "On Hold", "150", "red", 12, 1240, "ITM-1001"],
  ["450010", 3, "2026-11-21", "2026-12-02", "In Progress", "280", "yellow", 320, 2.4, "ITM-1010"],
  ["450011", 0, "2026-11-20", "2026-12-16", "Pending", "220", "green", 40, 24.5, "ITM-1017"],
  ["450012", 11, "2026-11-19", "2026-12-03", "Completed", "400", "green", 75, 8.9, "ITM-1008"],
  ["450013", 12, "2026-11-18", "2026-12-01", "In Progress", "280", "yellow", 35, 14.2, "ITM-1014"],
  ["450014", 1, "2026-11-17", "2026-12-07", "Pending", "220", "green", 26, 218, "ITM-1005"],
  ["450015", 8, "2026-11-16", "2026-12-04", "On Hold", "150", "red", 18, 72, "ITM-1012"],
  ["450016", 15, "2026-11-15", "2026-12-02", "Completed", "400", "green", 95, 47.25, "ITM-1006"],
  ["450017", 0, "2026-11-14", "2026-12-01", "In Progress", "280", "yellow", 52, 31.5, "ITM-1004"],
  ["450018", 17, "2026-11-13", "2026-12-08", "Pending", "220", "green", 14, 465, "ITM-1018"],
  ["450019", 3, "2026-11-12", "2026-11-29", "Completed", "400", "green", 45, 63.8, "ITM-1019"],
  ["450020", 19, "2026-11-11", "2026-12-05", "In Progress", "280", "yellow", 22, 289, "ITM-1020"],
] as const;

export const DEMO_PURCHASE_ORDERS: JDEPurchaseOrder[] = purchaseOrderRows.map(
  ([poNumber, supplierIndex, orderDate, requestedDeliveryDate, status, statusCode, riskLevel, quantity, unitCost, itemNumber], index) => ({
    poNumber,
    supplierName: DEMO_SUPPLIERS[supplierIndex].name,
    supplierId: DEMO_SUPPLIERS[supplierIndex].id,
    orderDate,
    requestedDeliveryDate,
    status,
    statusCode,
    riskLevel,
    delayProbability: riskLevel === "red" ? 82 : riskLevel === "yellow" ? 48 : 12,
    quantity,
    unitCost,
    totalAmount: quantity * unitCost,
    itemNumber,
    id: index + 1,
  }),
);

const salesOrderRows = [
  ["560001", "Canyon Ridge Manufacturing", "ITM-1001", 8, 1560, "2026-12-04", "520", "critical", "red"],
  ["560002", "Atlas Medical Systems", "ITM-1017", 42, 34.5, "2026-12-05", "520", "high", "yellow"],
  ["560003", "Pioneer Automation", "ITM-1002", 16, 465, "2026-12-06", "540", "high", "yellow"],
  ["560004", "Everwell Packaging", "ITM-1010", 400, 3.25, "2026-12-01", "560", "medium", "green"],
  ["560005", "Redstone Energy", "ITM-1005", 55, 274, "2026-12-09", "520", "high", "red"],
  ["560006", "Northstar Robotics", "ITM-1006", 60, 59, "2026-12-07", "540", "medium", "green"],
  ["560007", "Canyon Ridge Manufacturing", "ITM-1007", 12, 218, "2026-12-08", "560", "high", "yellow"],
  ["560008", "Summit Retail Group", "ITM-1004", 250, 39.5, "2026-12-03", "580", "low", "green"],
  ["560009", "Pioneer Automation", "ITM-1009", 28, 118, "2026-12-10", "520", "critical", "red"],
  ["560010", "Bluewater Medical", "ITM-1014", 140, 18.25, "2026-12-02", "540", "medium", "green"],
  ["560011", "Atlas Medical Systems", "ITM-1013", 20, 395, "2026-12-11", "560", "high", "yellow"],
  ["560012", "Redstone Energy", "ITM-1011", 85, 69.5, "2026-12-06", "580", "medium", "green"],
  ["560013", "Westline Distribution", "ITM-1016", 110, 48, "2026-12-12", "520", "low", "green"],
  ["560014", "Canyon Ridge Manufacturing", "ITM-1012", 30, 89, "2026-12-13", "540", "critical", "red"],
  ["560015", "Everwell Packaging", "ITM-1003", 320, 16.5, "2026-12-04", "560", "medium", "green"],
  ["560016", "Northstar Robotics", "ITM-1018", 14, 548, "2026-12-14", "580", "high", "yellow"],
  ["560017", "Bluewater Medical", "ITM-1019", 46, 79.5, "2026-12-09", "520", "low", "green"],
  ["560018", "Westline Distribution", "ITM-1020", 18, 345, "2026-12-15", "540", "high", "yellow"],
  ["560019", "Summit Retail Group", "ITM-1008", 90, 12.25, "2026-12-07", "560", "medium", "green"],
  ["560020", "Redstone Energy", "ITM-1015", 24, 159, "2026-12-16", "520", "critical", "red"],
] as const;

export const DEMO_SALES_ORDERS: JDESalesOrder[] = salesOrderRows.map(
  ([soNumber, customerName, itemNumber, quantity, unitPrice, requestedShipDate, statusCode, priority, fulfillmentRisk]) => ({
    soNumber,
    customerName,
    itemNumber,
    secondItemNumber: itemNumber,
    thirdItemNumber: "",
    quantity,
    unitPrice,
    totalAmount: quantity * unitPrice,
    requestedShipDate,
    statusCode,
    status: statusCode === "520"
      ? "Enter Order/Receive EDI Order"
      : statusCode === "540"
        ? "Print Pick"
        : statusCode === "560"
          ? "Ship Confirmation"
          : "Print Invoices",
    priority,
    fulfillmentRisk,
  }),
);

const shipmentRows = [
  ["SHP-7001", "FedEx", "Seattle", "USA", "Portland, USA", "2026-12-01", "In Transit", "yellow", 8],
  ["SHP-7002", "UPS", "Toronto", "Canada", "Detroit, USA", "2026-12-02", "Picked Up", "green", 12],
  ["SHP-7003", "DHL", "Taipei", "Taiwan", "Los Angeles, USA", "2026-12-04", "In Transit", "red", 16],
  ["SHP-7004", "FedEx", "Chicago", "USA", "Cleveland, USA", "2026-12-01", "Delivered", "green", 7],
  ["SHP-7005", "UPS", "Monterrey", "Mexico", "Austin, USA", "2026-12-03", "In Transit", "yellow", 10],
  ["SHP-7006", "DHL", "Osaka", "Japan", "San Jose, USA", "2026-12-06", "Picked Up", "green", 14],
  ["SHP-7007", "FedEx", "Hamburg", "Germany", "Boston, USA", "2026-12-05", "In Transit", "yellow", 9],
  ["SHP-7008", "UPS", "Denver", "USA", "Phoenix, USA", "2026-12-01", "Delivered", "green", 6],
  ["SHP-7009", "DHL", "Ho Chi Minh City", "Vietnam", "Dallas, USA", "2026-12-07", "In Transit", "red", 18],
  ["SHP-7010", "FedEx", "Atlanta", "USA", "Miami, USA", "2026-12-02", "Picked Up", "green", 11],
  ["SHP-7011", "UPS", "Seoul", "South Korea", "New York, USA", "2026-12-08", "In Transit", "yellow", 13],
  ["SHP-7012", "DHL", "Dublin", "Ireland", "Chicago, USA", "2026-12-04", "Delivered", "green", 5],
  ["SHP-7013", "FedEx", "Vancouver", "Canada", "Seattle, USA", "2026-12-01", "In Transit", "green", 9],
  ["SHP-7014", "UPS", "Amsterdam", "Netherlands", "Newark, USA", "2026-12-09", "Picked Up", "yellow", 15],
  ["SHP-7015", "DHL", "Dallas", "USA", "Houston, USA", "2026-12-02", "In Transit", "green", 7],
  ["SHP-7016", "FedEx", "Mexico City", "Mexico", "San Antonio, USA", "2026-12-05", "Delivered", "green", 6],
  ["SHP-7017", "UPS", "Tokyo", "Japan", "San Francisco, USA", "2026-12-10", "In Transit", "yellow", 17],
  ["SHP-7018", "DHL", "Frankfurt", "Germany", "Atlanta, USA", "2026-12-06", "Picked Up", "green", 8],
  ["SHP-7019", "FedEx", "Montreal", "Canada", "Albany, USA", "2026-12-03", "In Transit", "red", 19],
  ["SHP-7020", "UPS", "Minneapolis", "USA", "Milwaukee, USA", "2026-12-01", "Delivered", "green", 4],
] as const;

export const DEMO_SHIPMENTS: JDEShipment[] = shipmentRows.map(
  ([shipmentNumber, carrier, originCity, originCountry, destination, eta, status, riskLevel, temperature], index) => ({
    shipmentNumber,
    carrier,
    originCity,
    originCountry,
    destination,
    eta,
    status,
    riskLevel,
    statusCode: status === "Delivered" ? "400" : status === "In Transit" ? "560" : "540",
    temperature,
    trackingNumber: `TRK-2026-${String(index + 1).padStart(4, "0")}`,
    temperatureAlert: temperature < 5 || temperature > 15,
  }),
);
