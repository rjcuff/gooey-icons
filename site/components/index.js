// The code people copy is the very file that runs on the page, read as text by ?raw.
import { HoldButton } from './HoldButton.jsx';
import holdCode from './HoldButton.jsx?raw';
import { SegmentedControl } from './SegmentedControl.jsx';
import segmentsCode from './SegmentedControl.jsx?raw';
import { SeatStepper } from './SeatStepper.jsx';
import seatsCode from './SeatStepper.jsx?raw';
import { AddToCartButton } from './AddToCartButton.jsx';
import addToCartCode from './AddToCartButton.jsx?raw';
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
  { name: 'Copy', Component: CopyButton, code: copyCode },
  { name: 'Theme', Component: ThemeSwitch, code: themeCode },
  { name: 'Delete', Component: DeleteButton, code: deleteCode },
  { name: 'Add to cart', Component: AddToCartButton, code: addToCartCode },
  { name: 'Play and pause', Component: PlayButton, code: playCode },
];
