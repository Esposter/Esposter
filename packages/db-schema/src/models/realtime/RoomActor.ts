// Who a write is done as. The device, when named, is the one whose own socket is not sent the write's echo
export interface RoomActor {
  deviceId?: string;
  userId: string;
}
