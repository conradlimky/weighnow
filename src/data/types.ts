export type Cat = 'veg' | 'tofu' | 'meat' | 'sea' | 'yog' | 'sauce' | 'top';
export interface Ingredient { id: string; name: string; cat: Cat; min: number; max: number;
  /** Comes out of a machine instead of a tub, in this colour. */ pour?: 'yoghurt' | 'sauce'; colour?: string;
  /** How many pieces come with one spoonful. */ bits?: number }
export interface Choice { id: string; name: string; note?: string; extra: number; colour?: string; /** Tossed, not served in soup. */ dry?: boolean; /** Colour the sauce gives the food. */ glaze?: string }
export type Counter = 'tubs' | 'spouts' | 'bowls';
/** A logo placed in the 3D shop. `at` is in metres; the game's z is Blender's -y. */
export interface BrandSpot { art: string; at: number[]; w: number; face: string; raised: number }
export interface Person { at: number[]; turn: number; colour: string; pose: string; hat: string | null; apron: boolean }
export interface Layout { people: Person[]; /** Solid things on the floor: [x0, x1, z0, z1] */ solid: number[][]; /** Things the camera must not end up behind: [x0, x1, y0, y1, z0, z1] */ walls: number[][]; brand: BrandSpot[];
  /** Where each counter section stands, if not in a row along the back: the middle of its front edge, which way it faces, and whether it is the buffet island. */
  bays?: Bay[];
  /** -1 when the weigh counter is at the back left instead of the back right. */ weigh?: number;
  /** Where the bowl goes on the table you sit at, if not the usual one. */ table?: number[];
  /** Where the flat-price dessert station stands, like a section. */ treat?: Bay;
  /** An open food court instead of a shop in a mall: how far toward the camera you may walk, and where you start. */ court?: { z: number; start: number };
  /** Half the room's width and its depth from the door, when not 4.5 by 10. */ room?: { x: number; d: number };
  /** Where the scale's middle is, when the checkout is not at the back. It faces the back wall either way. */ checkout?: { x: number; z: number; /** How far right of the scale's middle you stand to pay; the default stands you to its left. */ walk?: number; /** Turned this far (radians, about the vertical) from facing the back wall. */ yaw?: number; /** On tall screens, a wider lens (degrees) where something stands close behind you at the till. */ tight?: number } }
export interface Bay { x: number; z: number; yaw: number; isle?: number; /** One strip of bowls this far apart, instead of two rows. */ gap?: number; /** Froyo machines this far apart, instead of side by side. */ pitch?: number }
/** Something on the help-yourself dessert station. */
export interface Treat { id: string; name: string; colour: string; shape: 'cream' | 'cube' | 'slab' | 'bean' | 'pearl' | 'crumb' }
export interface Shop {
  /** A flat-price dessert station: one price, not weighed. */ treat?: { name: string; price: number; paper: string; items: Treat[] };
  id: string; level: 'mala' | 'dessert' | 'rice'; name: string; outlet: string;
  pricing: { per100g: number; minGrams: number; service: number; gst: number };
  priceChecked: string; priceNote: string;
  ingredients: Ingredient[]; soups: Choice[]; spicySoups: string[]; spice: string[];
  /** Ingredients the kitchen can fry or boil. Fried unless the customer says otherwise. */
  fry: string[];
  /** Left to right along the back wall. Ingredients follow the same order, `count` to a section. */
  sections: { name: string; icon: string; kind: Counter; count: number; /** Sections in different areas (the froyo wall, the island) are not one step apart. */ area?: string }[];
  soup?: string; words: { mine: string; go: string; finish: string; holds: 'bowl' | 'cup' };
  /** Board colour behind the logo. */ sign: string;
  scene: { files: string; layout: Layout; mall: string; tag: string; dish: { out: string; in: string; rim?: string; sides?: number } };
}
