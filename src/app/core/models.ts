export type ResourceType = 'characters' | 'episodes' | 'locations';
export type SortDir = 'asc' | 'desc';

export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';
export type CharacterGender = 'Female' | 'Male' | 'Genderless' | 'unknown';

export type Character = {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: CharacterGender;
  origin: { name: string; url: string };
  location: { name: string; url: string };
  image: string;
  episode: string[];
  url: string;
  created: string;
};

export type Episode = {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  created: string;
};

export type Location = {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residents: string[];
  url: string;
  created: string;
};

export type ResourceMap = {
  characters: Character;
  episodes: Episode;
  locations: Location;
};

export type Resource = Character | Episode | Location;

export type ApiInfo = {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
};

export type ApiListResponse<T> = {
  info: ApiInfo;
  results: T[];
};

export function isResourceType(v: string | null | undefined): v is ResourceType {
  return v === 'characters' || v === 'episodes' || v === 'locations';
}

export function isCharacter(resource: ResourceType, item: Resource): item is Character {
  return resource === 'characters';
}

export function isEpisode(resource: ResourceType, item: Resource): item is Episode {
  return resource === 'episodes';
}

export function isLocation(resource: ResourceType, item: Resource): item is Location {
  return resource === 'locations';
}
