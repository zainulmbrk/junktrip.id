// motorbike
export type MotorbikeProps = {
  _id?: string;
  id?: string;
  title: string;        
  brand?: string;       
  pricePerDay: number;  
  transmission: string; 
  features?: string[];  
  image: any;           
};

// car
export type CarProps = {
  _id?: string;
  id?: string;
  title: string;
  brand?: string;
  pricePerDay: number;
  transmission: string;
  seats?: number;       
  features?: string[];
  image: any;
  type?: string;
};

export type VehicleProps = CarProps | MotorbikeProps;

export type TourProps = {
  id?: string;
  _id?: string;
  title: string;
  slug: string | { current: string };
  badge?: string;
  location: string;
  duration: string;
  price: number;
  rating?: number;
  image: any;
  description?: string;
  highlights?: string[];
  includes?: string[];
  excludes?: string[];
  gallery?: Array<{
    caption?: string;
    [key: string]: any;
  }>;
  priceTable?: {
    subNote?: string;
    categories?: string[];
    rows?: Array<{
      paxRange: string;
      prices: number[];
    }>;
  };
  itinerary?: Array<{
    day: string;
    title: string;
    activities?: string[];
    detail?: string;
  }>;
};

export interface TestimonialProps {
  _id: string;
  name: string;
  role?: string;
  review: string;
  rating: number;
  avatar?: any;
}

export interface FaqProps {
  _id: string;
  question: string;
  answer: string;
  order?: number;
}

export interface ServiceProps {
  _id: string;
  title: string;
  badge?: string;
  description: string;
  linkUrl: string;
  iconName?: string;
}

export interface AdvantageProps {
  _id: string;
  title: string;
  description: string;
  iconName?: string;
}

export interface TermsProps {
  _id: string;
  title: string;
  icon?: string;
  items: string[];
  order?: number;
}

export interface HowToOrderProps {
  _id: string;
  stepNumber: number;
  title: string;
  description: string;
  icon?: string;
}