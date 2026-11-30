import {
  getJDEInventoryItems,
  getJDEPurchaseOrders,
  getJDESalesOrders,
  getJDESuppliers,
} from "./jdeDb";

type TableRow = Record<string, string | number>;

function renderTable(rows: TableRow[]): string {
  if (rows.length === 0) return "No matching records found.";
  const headers = Object.keys(rows[0]);
  const lines = [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows.map(row => `| ${headers.map(header => String(row[header] ?? "")).join(" | ")} |`),
  ];
  return lines.join("\n");
}

export async function answerSupplyChainQuestion(question: string): Promise<string> {
  const normalized = question.toLowerCase().replace(/\s+/g, " ").trim();
  const [salesOrders, purchaseOrders, inventory, suppliers] = await Promise.all([
    getJDESalesOrders(),
    getJDEPurchaseOrders(),
    getJDEInventoryItems(),
    getJDESuppliers(),
  ]);

  if (normalized.includes("f4211") && /(explain|what|table|describe)/.test(normalized)) {
    return [
      "**F4211 — Sales Order Detail (JDE EnterpriseOne)**",
      "",
      "F4211 stores sales order line-level data. A single order can have multiple rows, one for each item or line.",
      "",
      "- `SDDOCO` / `SDDCTO`: sales order number and document type",
      "- `SDITM`, `SDLITM`, `SDAITM`: internal, second, and third item identifiers",
      "- `SDUORG`: quantity ordered",
      "- `SDUPRC`: unit price",
      "- `SDNXTR`: next status in the order workflow",
      "- `SDPRIO`: order priority",
      "- `SDDRQJ`: requested date in JDE Julian date format",
      "",
      "The header is commonly stored in F4201; customer details are associated through the address book (F0101).",
    ].join("\n");
  }

  if (normalized.includes("f0101") || (normalized.includes("top 5") && normalized.includes("supplier"))) {
    return renderTable(suppliers.slice(0, 5).map(supplier => ({
      AN8: supplier.id,
      ABALPH: supplier.name,
      ABAT1: supplier.type,
      Country: supplier.country,
    })));
  }

  if (normalized.includes("item cost") || normalized.includes("item costs") || normalized.includes("costs from inventory") || normalized.includes("inventory cost")) {
    return renderTable(inventory.map(item => ({
      Item: item.itemCode,
      Description: item.description,
      "Unit Cost": `$${item.unitCost.toFixed(2)}`,
      "Quantity on Hand": item.quantityOnHand,
      "Inventory Value": `$${(item.unitCost * item.quantityOnHand).toFixed(2)}`,
    })));
  }

  if (normalized.includes("top supplier")) {
    const counts = new Map<string, number>();
    purchaseOrders.forEach(order => {
      counts.set(order.supplierId || "", (counts.get(order.supplierId || "") || 0) + 1);
    });
    const topSuppliers = suppliers
      .map(supplier => ({ supplier, poCount: counts.get(supplier.id) || 0 }))
      .sort((a, b) => b.poCount - a.poCount || a.supplier.name.localeCompare(b.supplier.name))
      .slice(0, 5);
    return renderTable(topSuppliers.map(({ supplier, poCount }) => ({
      Supplier: supplier.name,
      "Supplier ID": supplier.id,
      "PO Count": poCount,
    })));
  }

  if (normalized.includes("top inventory") || normalized.includes("top item")) {
    return renderTable([...inventory]
      .sort((a, b) => b.quantityOnHand - a.quantityOnHand)
      .slice(0, 5)
      .map(item => ({
        Item: item.itemCode,
        Description: item.description,
        "Quantity on Hand": item.quantityOnHand,
        "Quantity Available": item.quantityAvailable,
        "Stockout Risk": item.stockoutRisk,
      })));
  }

  if (normalized.includes("stockout") || normalized.includes("stock out")) {
    const atRisk = inventory
      .filter(item => normalized.includes("critical")
        ? item.stockoutRisk === "critical"
        : item.stockoutRisk === "critical" || item.stockoutRisk === "high")
      .sort((a, b) => a.daysOfSupply - b.daysOfSupply);
    return `**${atRisk.length} critical stockout risks found.**\n\n${renderTable(atRisk.map(item => ({
      Item: item.itemCode,
      Description: item.description,
      Available: item.quantityAvailable,
      "Days of Supply": item.daysOfSupply,
      Risk: item.stockoutRisk,
      "Predicted Stockout": item.predictedStockoutDate,
    })))}`;
  }

  if (normalized.includes("item detail") || normalized.includes("stock information") || normalized.includes("inventory item")) {
    return renderTable(inventory.map(item => ({
      Item: item.itemCode,
      Description: item.description,
      Category: item.category,
      "Quantity on Hand": item.quantityOnHand,
      Reserved: item.quantityReserved,
      Available: item.quantityAvailable,
      "Reorder Point": item.reorderPoint,
      "Safety Stock": item.safetyStock,
      "Days of Supply": item.daysOfSupply,
      "Unit Cost": `$${item.unitCost.toFixed(2)}`,
      Risk: item.stockoutRisk,
    })));
  }

  if (normalized.includes("recent") && (normalized.includes("purchase") || normalized.includes("po"))) {
    return renderTable([...purchaseOrders]
      .sort((a, b) => b.orderDate.localeCompare(a.orderDate))
      .slice(0, 5)
      .map(order => ({
        "PO Number": order.poNumber,
        Supplier: order.supplierName,
        "Order Date": order.orderDate,
        Status: order.status,
        Quantity: order.quantity || 0,
        Amount: `$${(order.totalAmount || 0).toFixed(2)}`,
      })));
  }

  if (normalized.includes("sales order") && (normalized.includes("priority") || normalized.includes("high priority"))) {
    const highPriority = salesOrders.filter(order =>
      order.priority === "high" || order.priority === "critical",
    );
    return `**${highPriority.length} high-priority sales orders.**\n\n${renderTable(highPriority.map(order => ({
      "SO Number": order.soNumber,
      Customer: order.customerName,
      Item: order.itemNumber,
      Quantity: order.quantity,
      Priority: order.priority,
      Status: order.status,
      Total: `$${order.totalAmount.toFixed(2)}`,
    })))}`;
  }

  if (normalized.includes("sales order") && normalized.includes("520")) {
    const openOrders = salesOrders.filter(order => order.statusCode === "520");
    return `**${openOrders.length} open sales orders at status 520.**\n\n${renderTable(openOrders.map(order => ({
      "SO Number": order.soNumber,
      Customer: order.customerName,
      Item: order.itemNumber,
      Quantity: order.quantity,
      Priority: order.priority,
      Status: order.status,
      "Status Code": order.statusCode || "",
    })))}`;
  }

  if (normalized.includes("total sales quantity") || normalized.includes("sales quantity")) {
    const total = salesOrders.reduce((sum, order) => sum + order.quantity, 0);
    return `Total sales quantity across ${salesOrders.length} sales orders is **${total.toLocaleString()} units**.`;
  }

  if (normalized.includes("total purchase quantity") || normalized.includes("purchase quantity")) {
    const total = purchaseOrders.reduce((sum, order) => sum + (order.quantity || 0), 0);
    return `Total purchase quantity across ${purchaseOrders.length} purchase orders is **${total.toLocaleString()} units**.`;
  }

  if (normalized.includes("total quantity ordered") || normalized.includes("quantity ordered")) {
    const salesQuantity = salesOrders.reduce((sum, order) => sum + order.quantity, 0);
    const purchaseQuantity = purchaseOrders.reduce((sum, order) => sum + (order.quantity || 0), 0);
    return [
      `- Sales order quantity: **${salesQuantity.toLocaleString()} units**`,
      `- Purchase order quantity: **${purchaseQuantity.toLocaleString()} units**`,
      `- Combined quantity ordered: **${(salesQuantity + purchaseQuantity).toLocaleString()} units**`,
    ].join("\n");
  }

  if (normalized.includes("total number of orders") || normalized.includes("number of orders")) {
    return `There are **${salesOrders.length} sales orders**, **${purchaseOrders.length} purchase orders**, and **${salesOrders.length + purchaseOrders.length} total orders**.`;
  }

  return "I can answer questions about sales orders, purchase orders, inventory costs and stock, suppliers, F0101, and F4211. Try one of the suggested questions.";
}
