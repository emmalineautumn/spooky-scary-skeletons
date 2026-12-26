import { FloorsEnum } from "../types.ts";

export const floorNumToEnum = (floor: number) => {
  switch (floor) {
    case 0:
      return FloorsEnum.basement;
    case 1:
      return FloorsEnum.ground;
    default:
      return FloorsEnum.upper;
  }
};
