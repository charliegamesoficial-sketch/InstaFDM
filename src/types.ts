export interface GrowthStats {
  date: string;
  followers: number;
  views: number;
  likes: number;
}

export interface Profile {
  id: string;
  username: string;
  fullName: string;
  bio: string;
  avatar: string;
  banner?: string;
  followers: number;
  following: number;
  postsCount: number;
  verified: boolean;
  totalLikes: number;
  totalViews: number;
  isRealUser: boolean;
  createdAt: string;
  growthHistory: GrowthStats[];
  engagementRate?: number;
  growthRate?: number;
  realName?: string;
  password?: string;
  balance?: number;
}

export interface Post {
  id: string;
  profileId: string;
  authorUsername: string;
  authorFullName: string;
  authorAvatar: string;
  authorVerified: boolean;
  caption: string;
  imageUrl: string;
  isTextOnly?: boolean;
  category: string;
  likes: number;
  views: number;
  commentsCount: number;
  createdAt: string;
  isViral: boolean;
  engagementRate: number;
  music?: string;
  reachDetails: {
    explore: number;
    home: number;
    shares: number;
    hashtags: number;
  };
  likedByActiveProfile: boolean;
  isRepost?: boolean;
  repostedBy?: string;
  repostedByUsername?: string;
  repostId?: string;
  originalAuthorUsername?: string;
}

export interface Comment {
  id: string;
  postId: string;
  username: string;
  avatar: string;
  text: string;
  likes: number;
  createdAt: string;
  isUserAdded?: boolean;
  replies?: Comment[];
}

export interface Notification {
  id: string;
  type: "like" | "comment" | "follow" | "viral";
  username: string;
  avatar: string;
  text: string;
  time: string;
  postId?: string;
  read: boolean;
}

export interface TrendingTopic {
  tag: string;
  volume: string;
  category: string;
  growthRate: number; // e.g. +315%
}
