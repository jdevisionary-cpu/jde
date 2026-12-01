import { describe, expect, it } from "vitest";
import {
  getJDEInventoryItems,
  getJDEPurchaseOrders,
  getJDESalesOrders,
  getJDEShipments,
  getJDESuppliers,
} from "./jdeDb";
import { answerSupplyChainQuestion } from "./jdeAssistant";

describe("hardcoded JDE module data", () => {
  it("provides 20 records for each core module without a database connection", async () => {
    const [salesOrders, purchaseOrders, inventory, shipments, suppliers] = await Promise.all([
      getJDESalesOrders(),
      getJDEPurchaseOrders(),
      getJDEInventoryItems(),
      getJDEShipments(),
      getJDESuppliers(),
    ]);

    expect(salesOrders).toHaveLength(20);
    expect(purchaseOrders).toHaveLength(20);
    expect(inventory).toHaveLength(20);
    expect(shipments).toHaveLength(20);
    expect(suppliers).toHaveLength(24);
    expect(suppliers.filter(supplier => supplier.status === "active")).toHaveLength(20);
    expect(suppliers.filter(supplier => supplier.status === "inactive")).toHaveLength(4);
  });
});

describe("hardcoded supply-chain assistant", () => {
  it.each([
    ["Show high priority sales order details", "high-priority sales orders"],
    ["Open sales orders status 520", "status 520"],
    ["Recent purchase orders by order date", "PO Number"],
    ["Item costs from inventory", "Unit Cost"],
    ["Retrieve the top 5 records from F0101", "ABALPH"],
    ["Calculate the total sales quantity", "sales quantity"],
    ["Retrieve sales orders with high priority", "high-priority sales orders"],
    ["Calculate the total quantity ordered", "Combined quantity ordered"],
    ["Calculate the total purchase quantity", "purchase quantity"],
    ["Calculate the total number of orders", "total orders"],
    ["Retrieve item details including stock information", "Quantity on Hand"],
    ["Top suppliers by PO count", "PO Count"],
    ["Top inventory items by quantity on hand", "Quantity on Hand"],
    ["Explain JDE table F4211", "Sales Order Detail"],
    ["Critical stockout risks", "stockout risks found"],
    ["Sales orders status 520", "status 520"],
  ])("answers %s from the shared sample data", async (question, expected) => {
    const answer = await answerSupplyChainQuestion(question);
    expect(answer).toContain(expected);
  });
});
