import { AddToCartButton } from './AddToCartButton.jsx';
import { AskBox } from './AskBox.jsx';
import { CopyButton } from './CopyButton.jsx';
import { DeleteButton } from './DeleteButton.jsx';
import { DownloadButton } from './DownloadButton.jsx';
import { FilterChips } from './FilterChips.jsx';
import { GooSlider } from './GooSlider.jsx';
import { HoldButton } from './HoldButton.jsx';
import { LikeButton } from './LikeButton.jsx';
import { PasswordField } from './PasswordField.jsx';
import { PlayButton } from './PlayButton.jsx';
import { SeatStepper } from './SeatStepper.jsx';
import { SegmentedControl } from './SegmentedControl.jsx';
import { SubscribeField } from './SubscribeField.jsx';
import { ThemeSwitch } from './ThemeSwitch.jsx';
import { ToolApproval } from './ToolApproval.jsx';

// In the order of the page. file is where its code is, see code.js.
export const COMPONENTS = [
  { name: 'Like', file: 'LikeButton', Component: LikeButton },
  { name: 'Time range', file: 'SegmentedControl', Component: SegmentedControl },
  { name: 'Seats', file: 'SeatStepper', Component: SeatStepper },
  { name: 'Hold to confirm', file: 'HoldButton', Component: HoldButton },
  { name: 'Ask', file: 'AskBox', Component: AskBox },
  { name: 'Tool approval', file: 'ToolApproval', Component: ToolApproval },
  { name: 'Filters', file: 'FilterChips', Component: FilterChips },
  { name: 'Slider', file: 'GooSlider', Component: GooSlider },
  { name: 'Password', file: 'PasswordField', Component: PasswordField },
  { name: 'Subscribe', file: 'SubscribeField', Component: SubscribeField },
  { name: 'Download', file: 'DownloadButton', Component: DownloadButton },
  { name: 'Copy', file: 'CopyButton', Component: CopyButton },
  { name: 'Theme', file: 'ThemeSwitch', Component: ThemeSwitch },
  { name: 'Delete', file: 'DeleteButton', Component: DeleteButton },
  { name: 'Add to cart', file: 'AddToCartButton', Component: AddToCartButton },
  { name: 'Play and pause', file: 'PlayButton', Component: PlayButton },
];
