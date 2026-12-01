// The join whose ON condition a chunk array is: whether it is a left join, and the relation it joins
export interface JoinContext {
  isLeft: boolean;
  relation: string;
}
