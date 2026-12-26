import { catalogMetadata } from "@/lib/seo";
import RentCar from "@/components/rentCar/RentCar";

type Props = {};

const RentCarPage = (props: Props) => {
  return <RentCar />;
};

export default RentCarPage;

export const metadata = catalogMetadata("sewa-mobil");
