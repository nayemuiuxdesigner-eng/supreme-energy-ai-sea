/**
 * App icon set — Hugeicons (free, stroke rounded).
 * Every screen imports icons from here, so the set can be swapped in one place.
 * Names are the app's own semantic names; each maps to a Hugeicons glyph.
 */
import type { ComponentType } from 'react';
import { HugeiconsIcon, type HugeiconsProps, type IconSvgElement } from '@hugeicons/react';
import * as H from '@hugeicons/core-free-icons';

export type IconProps = Omit<HugeiconsProps, 'icon' | 'ref'>;
export type AppIcon = ComponentType<IconProps>;

function make(icon: IconSvgElement, name: string): AppIcon {
  const Icon = (props: IconProps) => <HugeiconsIcon icon={icon} size={24} strokeWidth={1.7} {...props} />;
  Icon.displayName = name;
  return Icon;
}

export const AlertCircle = make(H.AlertCircleIcon, 'AlertCircle');
export const AlertTriangle = make(H.Alert02Icon, 'AlertTriangle');
export const TriangleAlert = AlertTriangle;
export const ArrowLeft = make(H.ArrowLeft02Icon, 'ArrowLeft');
export const ArrowRight = make(H.ArrowRight02Icon, 'ArrowRight');
export const ArrowUpRight = make(H.ArrowUpRight01Icon, 'ArrowUpRight');
export const NoteEdit = make(H.NoteEditIcon, 'NoteEdit');
export const AlertDiamond = make(H.AlertDiamondIcon, 'AlertDiamond');
export const Bell = make(H.Notification01Icon, 'Bell');
export const BarChart3= make(H.ChartColumnIcon, 'BarChart3');
export const Boxes = make(H.PackageMovingIcon, 'Boxes');
export const Building2 = make(H.Building03Icon, 'Building2');
export const CalendarClock = make(H.Calendar03Icon, 'CalendarClock');
export const Check = make(H.Tick02Icon, 'Check');
export const CheckCircle2 = make(H.CheckmarkCircle02Icon, 'CheckCircle2');
export const ChevronDown = make(H.ArrowDown01Icon, 'ChevronDown');
export const ChevronRight = make(H.ArrowRight01Icon, 'ChevronRight');
export const Compass = make(H.CompassIcon, 'Compass');
export const CreditCard = make(H.CreditCardIcon, 'CreditCard');
export const Download = make(H.Download04Icon, 'Download');
export const Eye = make(H.ViewIcon, 'Eye');
export const EyeOff = make(H.ViewOffIcon, 'EyeOff');
export const FileImage = make(H.Image01Icon, 'FileImage');
export const FileOutput = make(H.FileExportIcon, 'FileOutput');
export const FileText = make(H.File01Icon, 'FileText');
export const FileUp = make(H.FileUploadIcon, 'FileUp');
export const Flag = make(H.Flag02Icon, 'Flag');
export const FlaskConical = make(H.LabsIcon, 'FlaskConical');
export const FolderOpen = make(H.FolderOpenIcon, 'FolderOpen');
export const Gauge = make(H.DashboardSpeed01Icon, 'Gauge');
export const Globe = make(H.Globe02Icon, 'Globe');
export const History = make(H.Clock01Icon, 'History');
export const Image = make(H.Image01Icon, 'Image');
export const ImagePlus = make(H.ImageAdd01Icon, 'ImagePlus');
export const Info = make(H.InformationCircleIcon, 'Info');
export const KeyRound = make(H.Key01Icon, 'KeyRound');
export const Landmark = make(H.BankIcon, 'Landmark');
export const Languages = make(H.TranslateIcon, 'Languages');
export const Layers = make(H.Layers01Icon, 'Layers');
export const LayoutDashboard = make(H.DashboardSquare02Icon, 'LayoutDashboard');
export const Lock = make(H.SquareLock02Icon, 'Lock');
export const LogIn = make(H.Login01Icon, 'LogIn');
export const LogOut = make(H.Logout01Icon, 'LogOut');
export const Mail = make(H.Mail01Icon, 'Mail');
export const Menu = make(H.Menu01Icon, 'Menu');
export const MessageSquare = make(H.Message01Icon, 'MessageSquare');
export const Minus = make(H.MinusSignIcon, 'Minus');
export const MoreHorizontal = make(H.MoreHorizontalIcon, 'MoreHorizontal');
export const Package = make(H.PackageIcon, 'Package');
export const PackageOpen = make(H.PackageOpenIcon, 'PackageOpen');
export const PackageSearch = make(H.PackageSearchIcon, 'PackageSearch');
export const PackageX = make(H.PackageRemoveIcon, 'PackageX');
export const Palette = make(H.PaintBoardIcon, 'Palette');
export const Pencil = make(H.PencilEdit02Icon, 'Pencil');
export const Plus = make(H.PlusSignIcon, 'Plus');
export const Power = make(H.PowerServiceIcon, 'Power');
export const PowerOff = make(H.UnavailableIcon, 'PowerOff');
export const RefreshCw = make(H.RefreshIcon, 'RefreshCw');
export const Rocket = make(H.Rocket01Icon, 'Rocket');
export const Save = make(H.FloppyDiskIcon, 'Save');
export const Search = make(H.Search01Icon, 'Search');
export const SearchX = make(H.SearchRemoveIcon, 'SearchX');
export const Send = make(H.SentIcon, 'Send');
export const Server = make(H.ServerIcon, 'Server');
export const Settings = make(H.Settings01Icon, 'Settings');
export const Settings2 = make(H.Settings02Icon, 'Settings2');
export const Shield = make(H.Shield01Icon, 'Shield');
export const ShieldCheck = make(H.SecurityCheckIcon, 'ShieldCheck');
export const Sparkles = make(H.SparklesIcon, 'Sparkles');
export const Tag = make(H.Tag01Icon, 'Tag');
export const Trash2 = make(H.Delete02Icon, 'Trash2');
export const Upload = make(H.Upload04Icon, 'Upload');
export const UploadCloud = make(H.CloudUploadIcon, 'UploadCloud');
export const UploadArrow = make(H.Upload02Icon, 'UploadArrow');
export const MoreVertical = make(H.MoreVerticalIcon, 'MoreVertical');
export const Share = make(H.Share08Icon, 'Share');
export const BrandsTotal = make(H.BitcoinShoppingIcon, 'BrandsTotal');
export const StoreVerified = make(H.StoreVerified01Icon, 'StoreVerified');
export const Translation = make(H.TranslationIcon, 'Translation');
export const UserCog = make(H.UserSettings01Icon, 'UserCog');
export const UserPlus = make(H.UserAdd01Icon, 'UserPlus');
export const X = make(H.Cancel01Icon, 'X');
export const Warehouse = make(H.WarehouseIcon, 'Warehouse');
export const Award = make(H.Award01Icon, 'Award');
export const UserGroup = make(H.UserGroupIcon, 'UserGroup');
