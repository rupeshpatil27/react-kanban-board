export type Id = string | number;

export type Task = {
  id: Id;
  columnId: Id;
  content: string;
  value: number;
  assignee?: string;
  tags: string[];
};

export type Column = {
  id: Id;
  title: string;
};
