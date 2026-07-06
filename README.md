<div align="center">
  <h1>🎬 MoodFlix: Context-Aware Hybrid Recommendation Engine</h1>
  <p><i>A full-stack MERN application integrating Alternating Least Squares (ALS) Matrix Factorization with real-time emotional context masking.</i></p>
</div>

---

![1783349653746](image/README/1783349653746.png)

---

## 📌 Project Motivation

While Collaborative Filtering (CF) via Matrix Factorization is a well-established and heavily researched algorithm in modern recommender systems, I elected to build this engine entirely from scratch. The primary goal was **pedagogical**: to deeply study the underlying mathematics of latent factor models, manage the engineering complexity of processing the massive **MovieLens 32M dataset**, and innovate by combining static historical predictions with a dynamic, real-time "Mood Mask" heuristic.

## 🏗️ System Architecture

The system is decoupled into a high-performance web interface, a RESTful backend API, and an offline PySpark Machine Learning pipeline.

```mermaid
graph TD
    subgraph Client
    A[React.js Frontend] -->|State Management| Redux[Redux Store]
    Redux -->|Mood & Watch State| A
    end

    subgraph Server
    B(Express.js API) -->|Auth & Validation| Middleware[JWT Middleware]
    Middleware -->|Controllers| C
    end

    subgraph Data Layer
    C[(MongoDB)] 
    end
  
    subgraph External
    D[TMDB API]
    end

    subgraph ML Pipeline
    E[PySpark ALS Engine] 
    F[(MovieLens 32M Dataset)]
    end

    A <-->|REST| B
    B <--> C
    B <--> D
    F -->|Data Mapping| E
    E -.->|Latent Factor Weights| C
```

---

## 🧮 The Mathematics: Alternating Least Squares (ALS)

To generate base recommendations, we utilize **Matrix Factorization**. We decompose the sparse user-item interaction matrix $R$ into two lower-dimensional matrices:

- $X$: User latent factors ($m \times f$)
- $Y$: Item latent factors ($n \times f$)

The predicted rating a user $u$ gives to item $i$ is the dot product of their vectors:

$$
\hat{r}_{ui} = x_u^T y_i
$$

To learn $X$ and $Y$, we minimize the regularized squared error loss function:

$$
L = \sum_{u,i \in S} (r_{ui} - x_u^T y_i)^2 + \lambda \left( \sum_u ||x_u||^2 + \sum_i ||y_i||^2 \right)
$$

Because both $x_u$ and $y_i$ are unknown, the problem is non-convex. We solve this using **Alternating Least Squares (ALS)**, where we fix $X$, solve for $Y$ (which becomes a convex ordinary least squares problem), then fix $Y$, and solve for $X$, repeating until convergence.

---

## 🎭 The Innovation: Real-Time Mood Masking

Historical machine learning predicts what a user likes generally, but it fails to capture their immediate emotional state. To solve this, we built a **Post-Filtering Funnel**:

1. **Phase 1 (ML Baseline):** Extract the user's top recommended movies from their latent vector dot-products.
2. **Phase 2 (Context Capture):** The user selects a mood on the UI (e.g., 😊 Happy, 🧠 Curious, ⚡ Adrenaline).
3. **Phase 3 (Genre Masking):** The backend dynamically intersects the ML baseline with TMDB Discover metadata mapped to the chosen mood, surfacing highly personalized, emotionally aligned results.

---

## 📊 Dataset: MovieLens 32M

The engine is trained on the **MovieLens 32M dataset**, requiring heavy preprocessing and chunking techniques to prevent memory overflow during execution.

![MovieLens 32M Rating Distribution](assets/rating_distribution.png)

### Data Pipeline Statistics:

* **Total Ratings:** 31,995,478
* **Total Movies:** ~87,000 mapped to TMDB IDs
* **Pipeline Strategy:** 2M-row chunks processed iteratively via Pandas/PySpark.

## 📉 Mood Filtering Impact

By applying our Real-Time Mood Masking on top of the initial ALS candidate pool, we can observe a drastic filtering funnel that isolates perfectly tailored movies:

![Mood Filtering Impact](assets/mood_filtering.png)

---

## 🚀 Technologies Used

* **Frontend**: React.js, Material-UI (MUI), Redux Toolkit, React Router.
* **Backend**: Node.js, Express.js, Mongoose.
* **Database**: MongoDB (NoSQL) for user profiles, interaction states (Watched, Liked).
* **Machine Learning**: Python, Pandas, PySpark (ALS Matrix Factorization).
* **External APIs**: TMDB (The Movie Database) for rich media metadata and image hosting
