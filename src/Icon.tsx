import { config } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faArrowsRotate,
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faDownload,
  faFileArrowUp,
  faFileZipper,
  faFolderOpen,
  faGear,
  faHouse,
  faImage,
  faImages,
  faLock,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faQuestionCircle,
  faRotateLeft,
  faRotateRight,
  faRulerCombined,
  faShieldHalved,
  faTrash,
  faTriangleExclamation,
  faWandMagicSparkles,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import '@fortawesome/fontawesome-svg-core/styles.css';

config.autoAddCss = false;
const icons = {
  home: faHouse,
  convert: faArrowsRotate,
  resize: faRulerCombined,
  about: faCircleInfo,
  privacy: faShieldHalved,
  github: faGithub,
  folder: faFolderOpen,
  upload: faFileArrowUp,
  image: faImage,
  images: faImages,
  download: faDownload,
  zip: faFileZipper,
  settings: faGear,
  help: faQuestionCircle,
  warning: faTriangleExclamation,
  error: faCircleExclamation,
  success: faCircleCheck,
  close: faXmark,
  add: faFileArrowUp,
  remove: faTrash,
  right: faArrowRight,
  rotateLeft: faRotateLeft,
  rotateRight: faRotateRight,
  zoomIn: faMagnifyingGlassPlus,
  zoomOut: faMagnifyingGlassMinus,
  lock: faLock,
  info: faCircleInfo,
  magic: faWandMagicSparkles,
} as const;
export type IconName = keyof typeof icons;
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return (
    <FontAwesomeIcon
      icon={icons[name]}
      className={`interface-icon ${className}`}
      aria-hidden="true"
    />
  );
}
