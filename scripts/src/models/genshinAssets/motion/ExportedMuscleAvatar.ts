// An Avatar asset as AnimeStudio exports it to JSON, as far as the muscle conversion reads it: the human skeleton's
// Nodes, their axes, the bones' indices and masses, the human scale and the skeleton's rest pose
export interface ExportedMuscleAvatar {
  m_Avatar: {
    m_Human: {
      m_HumanBoneIndex: number[];
      m_HumanBoneMass: number[];
      m_Scale: number;
      m_Skeleton: {
        m_AxesArray: {
          m_Limit: { m_Max: ExportedVector3; m_Min: ExportedVector3 };
          m_PostQ: ExportedQuaternion;
          m_PreQ: ExportedQuaternion;
          m_Sgn: ExportedVector3;
        }[];
        m_Node: { m_AxesId: number; m_ParentId: number }[];
      };
      m_SkeletonPose: { m_X: { q: ExportedQuaternion; t: ExportedVector3 }[] };
    };
  };
}
interface ExportedQuaternion {
  W: number;
  X: number;
  Y: number;
  Z: number;
}
interface ExportedVector3 {
  X: number;
  Y: number;
  Z: number;
}
