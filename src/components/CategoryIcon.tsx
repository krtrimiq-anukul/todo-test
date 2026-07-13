import * as LucideIcons from "lucide-react";

interface CategoryIconProps {
  name: string;
  className?: string;
}

export default function CategoryIcon({ name, className = "w-4 h-4" }: CategoryIconProps) {
  switch (name) {
    case "Personal":
      return <LucideIcons.User className={className} />;
    case "Work":
      return <LucideIcons.Briefcase className={className} />;
    case "Shopping":
      return <LucideIcons.ShoppingCart className={className} />;
    case "Fitness":
      return <LucideIcons.Dumbbell className={className} />;
    case "Ideas":
      return <LucideIcons.Lightbulb className={className} />;
    case "Finance":
      return <LucideIcons.CreditCard className={className} />;
    default:
      return <LucideIcons.Tag className={className} />;
  }
}
