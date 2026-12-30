import type { Design, Level } from '../engine/types';
import { teaStall } from './stage1/1-tea-stall';
import { busyMorning } from './stage1/2-busy-morning';
import { gymDesk } from './stage1/3-gym-desk';
import { bookshop } from './stage1/4-bookshop';
import { payments } from './stage1/5-payments';
import { liftClient } from './stage1/6-lift-client';
import { gymOnPaper } from './stage1/7-gym-on-paper';
import { secondCounter } from './stage1/8-second-counter';
import { shoeCounter } from './stage1/9-shoe-counter';
import { snakeAndLadder } from './stage2/1-snake-and-ladder';
import { vendingMachine } from './stage2/2-vending-machine';
import { parkingLot } from './stage2/3-parking-lot';
import { library } from './stage2/4-library';
import { referenceShelf } from './stage2/5-reference-shelf';
import { notifications } from './stage2/6-notifications';
import { vehicleFactory } from './stage2/7-vehicle-factory';
import { coffeeShop } from './stage2/8-coffee-shop';
import { patternShelf } from './stage2/9-pattern-shelf';
import { liftSystem } from './stage2/10-lift';
import { laundryShop } from './stage2/11-laundry';
import { chessClock } from './stage2/12-chess-clock';
import { workbench } from './stage3/1-workbench';
import { splitwise } from './stage3/2-splitwise';
import { chain } from './stage3/3-chain';
import { lru } from './stage3/4-lru';
import { oneSeat } from './stage3/5-one-seat';
import { movieBooking } from './stage3/6-movie-booking';
import { foodDelivery } from './stage3/7-food-delivery';
import { rateLimiter } from './stage3/8-rate-limiter';
import { fromNothing } from './stage3/9-from-nothing';
import { hospital } from './stage3/10-hospital';
import { oneTap } from './stage4/1-one-tap';
import { requests } from './stage4/2-requests';
import { moreServers } from './stage4/3-more-servers';
import { tables } from './stage4/4-tables';
import { reviews } from './stage4/5-reviews';
import { index } from './stage4/6-index';
import { numbers } from './stage4/7-numbers';
import { saleDay } from './stage4/8-sale-day';
import { allOrNothing } from './stage4/9-all-or-nothing';
import { pictures } from './stage4/10-pictures';
import { noticeBoard } from './stage4/11-notice-board';
import { secondDatabase } from './stage5/1-second-database';
import { splitting } from './stage5/2-splitting';
import { oneMoreMachine } from './stage5/3-ring';
import { slowJobs } from './stage5/4-slow-jobs';
import { payOnce } from './stage5/5-pay-once';
import { twoServers } from './stage5/6-two-servers';
import { oneOrMany } from './stage5/7-one-or-many';
import { deadPart } from './stage5/8-dead-part';
import { rightOrAvailable } from './stage5/9-right-or-available';
import { whoAreYou } from './stage5/10-who-are-you';
import { isItHealthy } from './stage5/11-is-it-healthy';
import { resultsDay } from './stage5/12-results-day';
import { toolBench } from './stage7/1-tool-bench';
import { threeAnswers } from './stage7/2-three-answers';
import { shortLinks } from './stage6/1-short-links';
import { newsFeed } from './stage6/2-news-feed';
import { chat } from './stage6/3-chat';
import { video } from './stage6/4-video';
import { rideSharing } from './stage6/5-ride-sharing';
import { ticketSale } from './stage6/6-ticket-sale';
import {
  crawler,
  fileSync,
  jobScheduler,
  ledger,
  manyNotifications,
  sharedLimiter,
  suggestions,
} from './stage6/short-systems';
import { onlineExam } from './stage6/exam';
import { keyValueStore, messageQueue, sharedCache, twoRegions } from './stage6/extra-rooms';

export const LEVELS: Level[] = [
  teaStall,
  busyMorning,
  gymDesk,
  bookshop,
  payments,
  liftClient,
  gymOnPaper,
  secondCounter,
  shoeCounter,
  snakeAndLadder,
  vendingMachine,
  parkingLot,
  library,
  referenceShelf,
  notifications,
  vehicleFactory,
  coffeeShop,
  patternShelf,
  liftSystem,
  laundryShop,
  chessClock,
  workbench,
  splitwise,
  chain,
  lru,
  oneSeat,
  movieBooking,
  foodDelivery,
  rateLimiter,
  fromNothing,
  hospital,
  oneTap,
  requests,
  moreServers,
  tables,
  reviews,
  index,
  numbers,
  saleDay,
  allOrNothing,
  pictures,
  noticeBoard,
  secondDatabase,
  splitting,
  oneMoreMachine,
  slowJobs,
  payOnce,
  twoServers,
  oneOrMany,
  deadPart,
  rightOrAvailable,
  whoAreYou,
  isItHealthy,
  resultsDay,
  shortLinks,
  newsFeed,
  chat,
  video,
  rideSharing,
  ticketSale,
  sharedLimiter,
  manyNotifications,
  suggestions,
  fileSync,
  crawler,
  ledger,
  jobScheduler,
  onlineExam,
  keyValueStore,
  sharedCache,
  messageQueue,
  twoRegions,
  toolBench,
  threeAnswers,
];
export const findLevel = (id: string) => LEVELS.find((l) => l.id === id);

/** The board of a level that is asked again later. */
const mainDesign = (level: Level): Design => {
  const step = level.steps.findLast((s) => s.type === 'design');
  return step?.type === 'design' ? step.design : level.twin;
};

/** What a check shows: the twin tomorrow, its second story after three days, the level itself after seven. */
export function checkDesign(level: Level, number: number): Design {
  const main = mainDesign(level);
  if (number === 0) return level.twin;
  if (number === 1) return main.again && main.again !== level.twin ? main.again : level.twin;
  return main;
}

/** The whole road. A stage with levels in LEVELS can be played. */
export const STAGES = [
  { number: 1, name: 'First steps', about: 'Small problems become classes', levels: 9 },
  { number: 2, name: 'Whole problems', about: 'Snake and ladder, parking lot, library, lift', levels: 12 },
  {
    number: 3,
    name: 'Working code',
    about: 'Splitwise, LRU cache, seat booking, in running Java',
    levels: 10,
  },
  { number: 4, name: 'One tap', about: 'Servers, tables, numbers, cache', levels: 11 },
  { number: 5, name: 'When it goes wrong', about: 'Copies, queues, paying once, dead parts', levels: 12 },
  { number: 6, name: 'Big systems', about: 'Chat, news feed, video, ride sharing', levels: 18 },
  { number: 7, name: 'Before the hall', about: 'Five tools, and the ear of an interviewer', levels: 2 },
];
