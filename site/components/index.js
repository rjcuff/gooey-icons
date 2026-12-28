// The code people copy is the very file that runs on the page, read as text by ?raw.
import { HoldButton } from './HoldButton.jsx';
import holdCode from './HoldButton.jsx?raw';
import { SegmentedControl } from './SegmentedControl.jsx';
import segmentsCode from './SegmentedControl.jsx?raw';
import { SeatStepper } from './SeatStepper.jsx';
import seatsCode from './SeatStepper.jsx?raw';
import { AddToCartButton } from './AddToCartButton.jsx';
import addToCartCode from './AddToCartButton.jsx?raw';
import { AskBox } from './AskBox.jsx';
import askCode from './AskBox.jsx?raw';
import { ToolApproval } from './ToolApproval.jsx';
import approvalCode from './ToolApproval.jsx?raw';
import { FilterChips } from './FilterChips.jsx';
import chipsCode from './FilterChips.jsx?raw';
import { GooSlider } from './GooSlider.jsx';
import sliderCode from './GooSlider.jsx?raw';
import { PasswordField } from './PasswordField.jsx';
import passwordCode from './PasswordField.jsx?raw';
import { SubscribeField } from './SubscribeField.jsx';
import subscribeCode from './SubscribeField.jsx?raw';
import { DownloadButton } from './DownloadButton.jsx';
import downloadCode from './DownloadButton.jsx?raw';
import { CopyButton } from './CopyButton.jsx';
import copyCode from './CopyButton.jsx?raw';
import { DeleteButton } from './DeleteButton.jsx';
import deleteCode from './DeleteButton.jsx?raw';
import { LikeButton } from './LikeButton.jsx';
import likeCode from './LikeButton.jsx?raw';
import { PlayButton } from './PlayButton.jsx';
import playCode from './PlayButton.jsx?raw';
import { ThemeSwitch } from './ThemeSwitch.jsx';
import themeCode from './ThemeSwitch.jsx?raw';

export const COMPONENTS = [
  { name: 'Like', Component: LikeButton, code: likeCode },
  { name: 'Time range', Component: SegmentedControl, code: segmentsCode },
  { name: 'Seats', Component: SeatStepper, code: seatsCode },
  { name: 'Hold to confirm', Component: HoldButton, code: holdCode },
  { name: 'Ask', Component: AskBox, code: askCode },
  { name: 'Tool approval', Component: ToolApproval, code: approvalCode },
  { name: 'Filters', Component: FilterChips, code: chipsCode },
  { name: 'Slider', Component: GooSlider, code: sliderCode },
  { name: 'Password', Component: PasswordField, code: passwordCode },
  { name: 'Subscribe', Component: SubscribeField, code: subscribeCode },
  { name: 'Download', Component: DownloadButton, code: downloadCode },
  { name: 'Copy', Component: CopyButton, code: copyCode },
  { name: 'Theme', Component: ThemeSwitch, code: themeCode },
  { name: 'Delete', Component: DeleteButton, code: deleteCode },
  { name: 'Add to cart', Component: AddToCartButton, code: addToCartCode },
  { name: 'Play and pause', Component: PlayButton, code: playCode },
];
