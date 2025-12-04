import { Button } from "@/components/ui/button";
import { BookOpen, Users, Library, Award } from "lucide-react";
import Image from "next/image";
import { Logo } from "@/components/ui/logo";

interface About3Props {
  title?: string;
  description?: string;
  mainImage?: {
    src: string;
    alt: string;
  };
  secondaryImage?: {
    src: string;
    alt: string;
  };
  breakout?: {
    src: string;
    alt: string;
    title?: string;
    description?: string;
    buttonText?: string;
    buttonUrl?: string;
  };
  companiesTitle?: string;
  companies?: Array<{
    src: React.ReactNode;
    alt: string;
    name: string;
  }>;
  achievementsTitle?: string;
  achievementsDescription?: string;
  achievements?: Array<{
    label: string;
    value: string;
  }>;
}

const defaultCompanies = [
  {
    src: <Library className="h-6 w-6" />,
    alt: "Public Libraries",
    name: "Public Libraries",
  },
  {
    src: <BookOpen className="h-6 w-6" />,
    alt: "Universities",
    name: "Universities",
  },
  {
    src: <Users className="h-6 w-6" />,
    alt: "Schools",
    name: "Schools",
  },
  {
    src: <Award className="h-6 w-6" />,
    alt: "Institutions",
    name: "Institutions",
  },
];

const defaultAchievements = [
  { label: "Books Managed", value: "50k+" },
  { label: "Active Members", value: "2,000+" },
  { label: "Daily Loans", value: "150+" },
  { label: "Partner Libraries", value: "10+" },
];

const About3 = ({
  title = "About Librarium",
  description = "Librarium is a comprehensive library management system designed to modernize how libraries operate. We empower institutions to manage their collections, members, and loans with efficiency and ease.",
  mainImage = {
    src: "/book-shelf.png",
    alt: "Library Bookshelf",
  },
  secondaryImage = {
    src: "/booknest.png",
    alt: "Reading Book",
  },
  breakout = {
    src: "/file.svg", // Using a generic icon for now as placeholder logo
    alt: "Librarium Logo",
    title: "Modernize Your Library",
    description:
      "Streamline your operations with our intuitive platform. From cataloging to circulation, we've got you covered.",
    buttonText: "Explore Collection",
    buttonUrl: "/books",
  },
  companiesTitle = "Trusted by institutions",
  companies = defaultCompanies,
  achievementsTitle = "Our Impact",
  achievementsDescription = "Helping libraries serve their communities better through technology and innovation.",
  achievements = defaultAchievements,
}: About3Props = {}) => {
  return (
    <section className="py-32">
      <div className="container max-w-5xl mx-auto">
        <div className="mb-14 grid gap-5 text-center md:grid-cols-2 md:text-left">
          <h1 className="text-5xl font-semibold">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        <div className="grid gap-7 lg:grid-cols-3">
          <Image
            src={mainImage.src}
            alt={mainImage.alt}
            className="size-full max-h-[620px] rounded-xl object-cover lg:col-span-2"
            width={1000}
            height={1000}
          />
          <div className="flex flex-col gap-7 md:flex-row lg:flex-col">
            <div className="bg-muted flex flex-col justify-between gap-6 rounded-xl p-7 md:w-1/2 lg:w-auto">
              <Logo />
              <div>
                <p className="mb-2 text-lg font-semibold">{breakout.title}</p>
                <p className="text-muted-foreground">{breakout.description}</p>
              </div>
              <Button variant="outline" className="mr-auto" asChild>
                <a href={breakout.buttonUrl}>{breakout.buttonText}</a>
              </Button>
            </div>
          </div>
        </div>
        <div className="py-32">
          <p className="text-center">{companiesTitle} </p>
          <div className="mt-8 flex flex-wrap justify-center gap-8">
            {companies.map((company, idx) => (
              <div
                className="flex items-center gap-3 text-muted-foreground"
                key={idx}
              >
                {company.src}
                <span className="font-medium">{company.name}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-muted relative overflow-hidden rounded-xl p-7 md:p-16">
          <div className="flex flex-col gap-4 text-center md:text-left">
            <h2 className="text-3xl font-semibold md:text-4xl">
              {achievementsTitle}
            </h2>
            <p className="text-muted-foreground max-w-xl">
              {achievementsDescription}
            </p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 text-center lg:grid-cols-4">
            {achievements.map((item, idx) => (
              <div className="flex flex-col gap-2" key={item.label + idx}>
                <span className="text-4xl font-semibold md:text-5xl">
                  {item.value}
                </span>
                <p className="text-sm md:text-base">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export { About3 };
