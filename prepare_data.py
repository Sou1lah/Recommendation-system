import pandas as pd
import os
import sys

def main():
    links_path = "./ml-32m/links.csv"
    ratings_path = "./ml-32m/ratings.csv"
    output_path = "./ml-32m/mapped_ratings.csv"

    print("Loading links.csv...")
    if not os.path.exists(links_path):
        print(f"Error: {links_path} not found!")
        sys.exit(1)
        
    links_df = pd.read_csv(links_path)
    # Drop rows without tmdbId and convert to int
    links_df = links_df.dropna(subset=['tmdbId'])
    links_df['tmdbId'] = links_df['tmdbId'].astype(int)
    
    # Create mapping dictionary from movieId -> tmdbId
    movie_to_tmdb = dict(zip(links_df['movieId'], links_df['tmdbId']))
    print(f"Mapped {len(movie_to_tmdb)} movies to TMDB IDs.")

    print("Processing ratings.csv in chunks to prevent memory issues...")
    if not os.path.exists(ratings_path):
        print(f"Error: {ratings_path} not found!")
        sys.exit(1)

    chunk_size = 2000000
    first_chunk = True
    total_rows = 0

    # Open output file for writing
    for chunk in pd.read_csv(ratings_path, chunksize=chunk_size, usecols=['userId', 'movieId', 'rating']):
        # Map movieId to tmdbId
        chunk['tmdbId'] = chunk['movieId'].map(movie_to_tmdb)
        
        # Drop rows where tmdbId couldn't be mapped
        chunk = chunk.dropna(subset=['tmdbId'])
        chunk['tmdbId'] = chunk['tmdbId'].astype(int)
        
        # Rename columns to match db schema: user_id, tmdb_id, ml_score
        chunk = chunk.rename(columns={'userId': 'user_id', 'tmdbId': 'tmdb_id', 'rating': 'ml_score'})
        chunk = chunk[['user_id', 'tmdb_id', 'ml_score']]
        
        # Write to csv
        if first_chunk:
            chunk.to_csv(output_path, index=False)
            first_chunk = False
        else:
            chunk.to_csv(output_path, mode='a', header=False, index=False)
            
        total_rows += len(chunk)
        print(f"Processed {total_rows} rows...")

    print(f"Preprocessing completed! Mapped {total_rows} ratings to TMDB IDs and saved to {output_path}")

if __name__ == "__main__":
    main()
