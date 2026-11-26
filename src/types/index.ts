export interface User {
  _id: string;
  id?: string;
  name: string;
  username?: string;
  email?: string;
  photo?: string;
  cover?: string;
  gender?: string;
  dateOfBirth?: string;
  createdAt?: string;
  followersCount?: number;
  followingCount?: number;
  bookmarksCount?: number;
}

/** The API sometimes returns likes as ids and sometimes as populated users. */
export type LikeRef = string | { _id: string };

export interface Comment {
  _id: string;
  content?: string;
  image?: string;
  commentCreator: User;
  post: string;
  likes?: LikeRef[];
  createdAt: string;
}

export interface Post {
  _id: string;
  id?: string;
  body?: string;
  image?: string;
  privacy?: string;
  user: User;
  likes?: LikeRef[];
  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  topComment?: Comment | null;
  createdAt: string;
}

export interface Pagination {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number | null;
  total?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: { pagination?: Pagination };
}

export interface Paginated<T> {
  items: T[];
  pagination?: Pagination;
}
