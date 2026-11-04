'use client';
import {createContext,useContext} from 'react';
import {BookmarkCheck} from 'lucide-react';
export const WatchlistContext=createContext(new Set());
export function WatchlistBadge({movieId}){const ids=useContext(WatchlistContext);return ids.has(String(movieId))?<span className="movie-watchlist-badge" role="img" aria-label="Quero assistir" title="Na sua lista Quero assistir"><BookmarkCheck size={18} strokeWidth={2}/></span>:null}
