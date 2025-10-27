# Business Logic Explanation

## System Overview

This system analyzes how products have been quoted in the past, based on stock codes loaded from a CSV.

---

## 📊 Data Models and Relationships

### 1. **Part** (Product/Component)
Represents a product in your catalog.

```
stock_code: "ABC123"  (unique product code)
description: "Electric motor 5HP"
```

### 2. **Quote** (Quotation)
Represents a quotation made to a client.

```
name: "Quote-2024-001"
status: "approved" (or "pending", "rejected")
```

### 3. **QuoteLineItem** (Quote Item)
Links a Quote with a Part, indicating how many were quoted and at what price.

```
quote: Quote-2024-001
part: ABC123
quantity: 5 units
price: $250.00 per unit
```

### 4. **CsvResult** (Analysis Results)
Stores the analysis results for each stock_code.

```
stock_code: "ABC123"
quotes_found: 3          (how many different quotations it has)
total_price: $3750.00    (sum of all quoted prices)
avg_price: $750.00       (average quotation price)
file_uploaded: "orders.csv"
created_at: timestamp
```

---

## 🔄 Processing Flow

### Step 1: User Uploads CSV
The CSV file contains a `stock_code` column with the products to analyze.

### Step 2: Validation
- Verifies that the `stock_code` column exists
- Extracts unique codes (removes duplicates)

### Step 3: Processing for Each Stock Code

For each `stock_code` in the CSV:

1. **Searches for the Part in the database**
   - If exists → continues
   - If NOT exists → creates a result with 0 values

2. **Searches for all QuoteLineItems** associated with that part

3. **If there are no items**:
   - Creates result with 0 values

4. **If there are items**:
   - Counts how many different quotations exist
   - Sums all prices
   - Calculates the average price

5. **Saves results** in the `CsvResult` table

---

## 💼 Real-World Example

Imagine you have a car parts business.

### Data in the Database:

**Part Table (Products):**
- Oil filter FC123
- 12V Battery BAT456
- 14 inch tires TIRE789

**Quote Table (Quotations made):**
- Quote-2024-001 (Status: approved)
- Quote-2024-002 (Status: pending)
- Quote-2024-003 (Status: approved)

**QuoteLineItem Table (Quotation details):**
| Quote | Part | Quantity | Price |
|-------|------|----------|-------|
| Quote-2024-001 | FC123 | 10 | $15.00 |
| Quote-2024-001 | BAT456 | 5 | $85.00 |
| Quote-2024-003 | FC123 | 8 | $16.00 |
| Quote-2024-002 | BAT456 | 12 | $80.00 |

### User Uploads CSV:

File `client_orders.csv`:
```
stock_code
FC123
BAT456
TIRE789
```

### Processed Results:

**1. For FC123 (Oil filter):**
- ✅ Part exists
- 📊 2 different quotations (Quote-2024-001 and Quote-2024-003)
- 💰 Total sum: $15 × 10 + $16 × 8 = $278.00
- 📈 Average price: $278 ÷ 18 units = $15.44

**2. For BAT456 (12V Battery):**
- ✅ Part exists
- 📊 2 different quotations (Quote-2024-001 and Quote-2024-002)
- 💰 Total sum: $85 × 5 + $80 × 12 = $1,265.00
- 📈 Average price: $1,265 ÷ 17 units = $74.41

**3. For TIRE789 (Tires):**
- ✅ Part exists in catalog
- 📊 0 quotations (never been quoted)
- 💰 Total sum: $0.00
- 📈 Average price: $0.00

---

## ❓ What Does This Mean in the Real World?

### Question: "How often do we quote this product?"

**Answer**: `quotes_found` = Number of different quotations where the product appeared

### Question: "How much money have we quoted in total for this product?"

**Answer**: `total_price` = Sum of all prices (quantity × unit price)

### Question: "What is the average price at which we quote this product?"

**Answer**: `avg_price` = Average price calculated from all quotations

---

## 🔍 Business Scenarios

### Scenario 1: Highly demanded product
- `quotes_found`: High (> 10 quotations)
- `avg_price`: Stable trend
- **Analysis**: Popular product with consistent prices

### Scenario 2: New product
- `quotes_found`: 0
- **Analysis**: Product never quoted, consider market strategy

### Scenario 3: Product with variable price
- `quotes_found`: Medium
- `avg_price`: Variable (high range)
- **Analysis**: Possible need to standardize prices

### Scenario 4: Declining product
- `quotes_found`: Low and decreasing
- **Analysis**: Consider discontinuing or offering incentives

---

## ✅ Implemented Validations

1. ✅ Validates that `stock_code` column exists in CSV
2. ✅ Handles cases where Part does not exist (creates result with 0)
3. ✅ Handles cases where Part exists but has no quotes (creates result with 0)
4. ✅ Counts distinct quotes (avoids duplicates)
5. ✅ Correctly calculates total_price (sum of all prices)
6. ✅ Correctly calculates avg_price (average of prices)
7. ✅ Saves filename for traceability
8. ✅ Filters empty or null values

---

## 📝 Technical Notes

### Why does `quotes_found` count "distinct" quotes?

Because the same quote can have multiple line items for the same part. For example:
- Quote-001 has FC123 in 2 different line items (different quantities or dates)
- It only counts as 1 quote, not as 2

### What is `total_price`?

The sum of **all** totals (quantity × price) of all quote line items for that part.

**Formula**: `Sum(quantity × price)` for all quote line items

**Example:**
- Quote-001: 10 units × $15.00 = $150.00
- Quote-002: 8 units × $16.00 = $128.00
**Total**: $278.00**

### What is `avg_price`?

The **weighted average** of unit prices, considering quantities.

**Formula**: `total_price ÷ total_quantity`

**Example:**
- Total value: $278.00
- Total quantity: 18 units
- **Average**: $278 ÷ 18 = $15.44 per unit

---

## 🎯 Main Use Case

**Situation**: A sales manager needs to know:
- Which products are quoted most frequently?
- What is the historical value of quotations per product?
- Are there products in the catalog that are never quoted?

**Solution**: The system allows:
1. Loading a list of products (CSV)
2. Analyzing historically how they have been quoted
3. Obtaining demand and price statistics

