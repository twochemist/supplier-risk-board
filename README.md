# Supplier Risk Board

Supplier Risk Board is a portfolio-ready operations dashboard for industrial supplier risk tracking. It is designed for manufacturing, quality, supplier industrialization, and launch teams that need a simple way to see which supplier issues can affect production continuity.

The first version uses local mock data only. There is no backend, authentication, database, MQTT integration, AI layer, or Docker setup.

## Industrial Use Case

Manufacturing teams often track supplier problems across spreadsheets, email threads, escalation calls, and containment reports. This project models a lightweight internal dashboard for:

- Supplier quality spills
- Injection molding defects
- Dimensional deviations
- GP12 containment actions
- Delivery delays
- Automation downtime at supplier plants
- Parts at risk for production

The goal is to make supplier escalations visible, sortable, and easy to intake during daily operations reviews.

## Features

- KPI cards for Open Issues, Critical Suppliers, Average Delay, and Parts at Risk
- Supplier issues table with realistic industrial mock data
- Risk badges: Low, Medium, High, Critical
- Status badges: Open, Contained, In Progress, Closed
- Filter by risk level and status
- Sort by nearest due date
- Create issue form with basic validation
- New issues are added to local React state
- Responsive dark industrial dashboard UI

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- Local mock data
- React local state

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```bash
http://localhost:3000
```

Build for production:

```bash
npm run build
```

## Project Structure

```text
app/
  globals.css
  layout.tsx
  page.tsx
components/
  SupplierRiskBoard.tsx
data/
  issues.ts
types/
  supplier-risk.ts
```

## Portfolio Notes

This project is intentionally scoped as a version 1 product concept. It demonstrates how an industrial operations tool can be designed before adding enterprise complexity.

Possible future iterations:

- Persistent issue storage
- Supplier master data
- CSV import/export
- Email escalation workflow
- Role-based access
- Power BI or ERP integration
- Audit trail for containment status changes
