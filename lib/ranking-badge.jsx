'use client';
import {createContext,useContext} from 'react';
import {Trophy} from 'lucide-react';
export const RankingContext=createContext({});
export function RankingBadge({movieId,inline=false}){const positions=useContext(RankingContext),rank=positions[String(movieId)];return rank?<span className={'personal-rank-badge '+(inline?'rank-inline':'')} title={rank+'º lugar no meu ranking'} aria-label={rank+'º lugar no meu ranking'}><Trophy size={14}/><span>{rank}º<small> meu ranking</small></span></span>:null}
