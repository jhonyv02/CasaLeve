import React from 'react';
import {Award, Bath, Bed, Boxes, Calendar, Check, Crown, Flame, Heart, Home, Lock, Sparkles, Star, Timer, Trophy, Users} from 'lucide-react';
import type {Badge} from '../core/types';
const icons={bath:Bath,bed:Bed,boxes:Boxes,calendar:Calendar,check:Check,crown:Crown,flame:Flame,heart:Heart,home:Home,sparkles:Sparkles,star:Star,timer:Timer,trophy:Trophy,users:Users};
export function AchievementBadge({badge,unlocked,large=false}:{badge:Badge;unlocked:boolean;large?:boolean}){
 const Icon=icons[badge.icon as keyof typeof icons]||Award;
 return <span className={`relative inline-flex shrink-0 items-center justify-center rounded-full border-2 ${large?'w-20 h-20':'w-12 h-12'} ${unlocked?(badge.accent==='peach'?'bg-[#FBEAD6] border-[#EED3B3] text-[#A96A2C]':'bg-[#E7EFE0] border-[#C8D9B8] text-[#4E6E35]'):'bg-[#F0ECE4] border-[#E0D9CD] text-[#817C72]'}`}>
  <Icon className={large?'w-10 h-10':'w-6 h-6'} aria-hidden="true"/>
  <span className={`absolute -right-1 -bottom-1 rounded-full p-1 ${unlocked?'bg-[#4E6E35] text-white':'bg-[#E8DFD1] text-[#655F55]'}`}>{unlocked?<Check className="w-3 h-3"/>:<Lock className="w-3 h-3"/>}</span>
 </span>;
}
