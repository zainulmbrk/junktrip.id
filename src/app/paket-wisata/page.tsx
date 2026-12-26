import { catalogMetadata } from "@/lib/seo";
import TourPackages from "@/components/tour/TourPackages";

type Props = {};

const TourPackagesPage = (props: Props) => {
  return <TourPackages />;
};

export default TourPackagesPage;

export const metadata = catalogMetadata("paket-wisata");
