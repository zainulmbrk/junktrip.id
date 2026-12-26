import { catalogMetadata } from "@/lib/seo";
import RentMotorbike from "@/components/rentMotor/RentMotorbike";
type Props = {};

const RentMotorbikePage = (props: Props) => {
  return <RentMotorbike />;
};

export default RentMotorbikePage;

export const metadata = catalogMetadata("sewa-motor");
