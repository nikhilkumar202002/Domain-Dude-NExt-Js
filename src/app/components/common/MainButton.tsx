import Link from "next/link";
import { GoArrowUpRight } from "react-icons/go";
import "./Styles.css";

interface MainButtonProps {
  label: string;
  href?: string;
  variant?: string;
  size?: string;
  className?: string;
  showArrow?: boolean;
}

const MainButton = ({ 
  label, 
  href = "#", 
  variant = "primary", 
  size = "md", 
  className = "", 
  showArrow = true 
}: MainButtonProps) => {
  return (
    <Link href={href} className={`main-btn ${variant} ${size} ${className}`}>
      <span className="label" data-text={label}>
        <span>{label}</span>
      </span>
      
      {showArrow && <GoArrowUpRight className="arrow-icon" />}
    </Link>
  );
};

export default MainButton;