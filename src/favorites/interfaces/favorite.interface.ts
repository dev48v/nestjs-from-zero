// ============================================================
// STEP 10: Favorite Interface — Data Shape for Favorites
// ============================================================
// WHY a separate interface for favorites? Favorites are a different domain
// from movies. A favorite has its own identity (id), its own metadata
// (addedAt, notes), and a REFERENCE to a movie (imdbId). This is the
// difference between "a movie" and "a movie I saved to my list."

export interface Favorite {
  id: string;          // WHY string UUID? Auto-increment integers leak info
                       // (how many favorites exist). UUIDs are opaque and
                       // unguessable — better for APIs.
  imdbId: string;      // Reference to the movie in OMDB
  title: string;       // Denormalized for quick display without API calls
  poster: string;      // Denormalized — avoids OMDB lookup for listing
  notes?: string;      // Optional user notes ("Great cinematography!")
  addedAt: string;     // ISO timestamp — when the favorite was saved
}
