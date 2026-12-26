import { Room } from "@/models/Room.ts";
import { FloorsEnum, gridAccessor } from "@/types.ts";
import { solver } from "@/solver.ts";
import { floorNumToEnum } from "@/utils/floorNumToEnum.ts";

export class GameMap {
  private rooms: Map<gridAccessor, Room> = new Map();
  private floorList: FloorsEnum[];
  private treasureRooms: Room[] = [];

  constructor(
    public readonly floorCount = 3,
    public readonly width = 5,
    public readonly height = 6,
  ) {
    this.floorList = this.createFloorList(this.floorCount).toArray();
  }

  public generate() {
    let solvable = false;
    while (!solvable) {
      this.resetMap();
      this.placeRooms();
      this.generateDoors();
      this.pickTreasureRooms();
      solvable = solver(this.rooms.values().toArray());
    }
  }

  public resetMap() {
    this.rooms = new Map();
    this.treasureRooms = [];
  }

  public getRoom(gridAccessor: gridAccessor) {
    return this.rooms.get(gridAccessor);
  }

  public placeRoom(gridAccessor: gridAccessor, room: Room, replace = false) {
    if (this.rooms.has(gridAccessor) && !replace) return;
    this.rooms.set(gridAccessor, room);
  }

  private randomSelector = (floor?: FloorsEnum): gridAccessor =>
    `${Math.floor(Math.random() * this.width)},${
      Math.floor(Math.random() * this.height)
    },${floor || Math.floor(Math.random() * this.floorCount)}`;

  private placeRooms() {
    const placeStairs = (floor: number) => {
      const location = this.randomSelector(floor);
      const [x, y] = location.split(",").map(Number);
      const stairs = new Room({
        name: "stairs",
        position: { x, y },
        level: floorNumToEnum(floor),
        floor,
      }, this);
      this.placeRoom(location, stairs);
    };
    const placeDungeon = () => {
      // TODO: This is silly, we should use a GridKey class
      const location = this.randomSelector(FloorsEnum.basement);
      const [x, y] = location.split(",").map(Number);
      const dungeon = new Room({
        name: "dungeon",
        position: { x, y },
        level: FloorsEnum.basement,
        floor: 0,
      }, this);
      this.placeRoom(location, dungeon);
    };
    placeDungeon();
    for (let floor = 0; floor < this.floorCount; floor++) {
      placeStairs(floor);
      for (let x = 0; x < this.width; x++) {
        for (let y = 0; y < this.height; y++) {
          this.placeRoom(
            `${x},${y},${floor}`,
            new Room({
              position: { x, y },
              level: floorNumToEnum(floor),
            }, this),
          );
        }
      }
    }
  }
  private generateDoors() {
  }

  private pickTreasureRooms() {
    for (let floor = 0; floor < this.floorCount; floor++) {
      let room = this.rooms.get(this.randomSelector(floor));
      while (!room || !room.doors.length || room.cannotHaveTreasure) {
        room = this.rooms.get(this.randomSelector(floor));
      }

      room.hasTreasure = true;
      this.treasureRooms[floor] = room;
    }
  }

  private *createFloorList(floors: number): Generator<FloorsEnum> {
    for (let i = 0; i < floors; i++) {
      yield floorNumToEnum(i);
    }
  }
}
