/** Standard 18-type chart (G9). Missing or custom types are handled explicitly. */
const chart:Record<string,[string[],string[],string[]?]> = {
  "Thường":[[],["Đá","Thép"],["Hồn"]],
  "Lửa":[["Cỏ","Băng","Sâu","Thép"],["Lửa","Nước","Đá","Rồng"]],
  "Nước":[["Lửa","Đất","Đá"],["Nước","Cỏ","Rồng"]],
  "Điện":[["Nước","Bay"],["Điện","Cỏ","Rồng"],["Đất"]],
  "Cỏ":[["Nước","Đất","Đá"],["Lửa","Cỏ","Độc","Bay","Sâu","Rồng","Thép"]],
  "Băng":[["Cỏ","Đất","Bay","Rồng"],["Lửa","Nước","Băng","Thép"]],
  "Đánh":[["Thường","Băng","Đá","Ác","Thép"],["Độc","Bay","Siêu","Sâu","Yêu"],["Hồn"]],
  "Độc":[["Cỏ","Yêu"],["Độc","Đất","Đá","Hồn"],["Thép"]],
  "Đất":[["Lửa","Điện","Độc","Đá","Thép"],["Cỏ","Sâu"],["Bay"]],
  "Bay":[["Cỏ","Đánh","Sâu"],["Điện","Đá","Thép"]],
  "Siêu":[["Đánh","Độc"],["Siêu","Thép"],["Ác"]],
  "Sâu":[["Cỏ","Siêu","Ác"],["Lửa","Đánh","Độc","Bay","Hồn","Thép","Yêu"]],
  "Đá":[["Lửa","Băng","Bay","Sâu"],["Đánh","Đất","Thép"]],
  "Hồn":[["Siêu","Hồn"],["Ác"],["Thường"]],
  "Rồng":[["Rồng"],["Thép"],["Yêu"]],
  "Ác":[["Siêu","Hồn"],["Đánh","Ác","Yêu"]],
  "Thép":[["Băng","Đá","Yêu"],["Lửa","Nước","Điện","Thép"]],
  "Yêu":[["Đánh","Rồng","Ác"],["Lửa","Độc","Thép"]],
};
export const normalizeElement = (type:string|null|undefined) => type==="Nham" ? "Đá" : type??"";
export function effectiveness(attack:string, defender:string[]) {
  if (!defender.length) return 1;
  if (attack==="∞") return defender.includes("∞") ? 1 : 2;
  const row = chart[attack];
  if (!row || defender.includes("∞")) return 1;
  return defender.reduce((result,raw)=>{
    const type=normalizeElement(raw);
    return result*(row[2]?.includes(type) ? 0 : row[0].includes(type) ? 2 : row[1].includes(type) ? .5 : 1);
  },1);
}
export function sameType(attack:string, attacker:string[]) {
  return attack && !["không hệ","Không thuộc tính"].includes(attack)
    && attacker.some(type=>normalizeElement(type)===attack) ? 1.5 : 1;
}
