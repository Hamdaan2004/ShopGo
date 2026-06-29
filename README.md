# ShopGo API

A modern, containerized, and secure e-commerce backend built with Node.js, Express, and PostgreSQL.

---

## 🚀 Features Built So Far

* **Containerized Infrastructure**: Fully orchestrated local environment utilizing Docker and Docker Compose for seamless development.
* **Database Management**: Integrated connection pooling with PostgreSQL (`pg`), featuring an automated, self-healing table initialization strategy.
* **Secure Registration Layer**: Complete `POST /api/auth/register` pipeline validating user credentials and storing accounts dynamically.
* **Cryptographic Security**: Advanced password security implemented using salt-generation and password-hashing via `bcryptjs`.

---

## 🛠️ Tech Stack

* **Runtime Environment**: Node.js
* **Backend Framework**: Express.js
* **Database Engine**: PostgreSQL
* **Containerization**: Docker & Docker Compose
* **Security & Cryptography**: Bcryptjs

---

## ⚙️ Setup & Installation

### Prerequisites
Make sure you have the following installed on your local machine:
* [Docker Desktop](https://www.docker.com/products/docker-desktop/)
* [Node.js](https://nodejs.org/) (Optional, for local linting)

### Installation Steps

1. **Clone the Repository**
   ```bash
   git clone [https://github.com/Hamdaan2004/ShopGo.git](https://github.com/Hamdaan2004/ShopGo.git)
   cd ShopGo
