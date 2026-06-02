# ⚙️ Pro-Shop Backend API

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://render.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

The engine driving the **Pro-Shop** e-commerce matrix. This repository hosts the production REST API responsible for inventory synchronization, customer order handling, transactional history aggregation, and serving secure records to the client dashboard.

---

## 🔗 Project Architecture & Links

To view the complete ecosystem infrastructure, reference both operational blocks:
* **Production API Base URL:** [https://backend-ecommerce-i0mn.onrender.com](https://backend-ecommerce-i0mn.onrender.com)
* **Frontend Admin Portal:** [https://github.com/INUOLAJI/backend-ecommerce.git](https://github.com/INUOLAJI/backend-ecommerce.git)

---

## ✨ Features

* **Order Ledger Streaming:** Exposes comprehensive transactional query lines (`/api/orders`) equipped with product items arrays, historical metadata, and granular currency tallies.
* **Flexible Dynamic Schema:** Robust JSON response structural design supporting fallback properties to seamlessly accommodate rapid data adjustments (e.g., handles structural transitions between `totalPrice`, `amount`, and relational nested user schemas safely).
* **Inventory Control Hub:** Specialized logic routing product definitions directly to pre-sorted layout slots matching modern retail tags like **Smart Tech**, **Audio Gear**, **Computers**, and **Gaming**.
* **Restful Optimization:** Fully lightweight, clean Express endpoints configured with secure CORS cross-origin policies to enable swift dashboard processing.

---

## 🛠️ Tech Stack

* **Runtime Environment:** Node.js
* **Backend Framework:** Express.js
* **Data Core:** Relational / Non-relational Database Stream (Supabase/PostgreSQL/MongoDB wrapper)
* **Hosting Environment:** Render Cloud Platform

---

## 🚀 Local Installation & Execution

### 1. Clone the Repository
```bash
git clone [https://github.com/INUOLAJI/backend-ecommerce.git](https://github.com/INUOLAJI/backend-ecommerce.git)
cd pro-shop-backend