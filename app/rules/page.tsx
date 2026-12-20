import Link from 'next/link';
import Header from '@/components/Header';

const RULES = [
  ['You must hang out with us at least once during your stay.', 'Non-negotiable. Porch counts. Waving from the car does not.'],
  ['Whoever finishes the coffee replaces the coffee.', 'The next guest should never meet an empty bag at 7 a.m.'],
  ['The good porch chair is first come, first served.', 'You cannot hold it with a sweater, a book or a child.'],
  ['Thermostat disputes go to whoever is coldest.', 'Their ruling is final until someone else gets colder.'],
  ['Board game wins go on the fridge.', 'Write it down. Expect a rematch at the next holiday.'],
  ['Leftovers become family property when you leave.', 'If you wanted that lasagna, you should have taken it.'],
  ['Leave one thing better than you found it.', 'A fluffed pillow counts. So does a fixed drawer.'],
  ['Bring back one good story.', 'It gets told at the next family dinner, with or without you.'],
  ['Photos of any bugs, skinks, salamanders or snakes you find must be sent to Wes within 12 hours.', 'Blurry counts. Not sending one does not.'],
];
const REAL = ['Leave linens washed when you leave, please.', 'Take the trash and recycling out.', 'Lock up and text the family thread when you leave.'];

export default function Rules() {
  return (
    <>
      <Header />
      <main className="main" style={{ gap: 40 }}>
        <div className="stack" style={{ gap: 8 }}>
          <h1>House rules</h1>
          <p className="muted" style={{ fontSize: 17 }}>Booking is free. These are the price.</p>
        </div>
        <ol className="rules">
          {RULES.map(([rule, detail], i) => (
            <li className="card" key={rule}>
              <span className="num">{i + 1}</span>
              <div className="stack tight">
                <div style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.35 }}>{rule}</div>
                <div className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>{detail}</div>
              </div>
            </li>
          ))}
        </ol>
        <section className="real stack" style={{ gap: 12 }}>
          <h2 style={{ fontSize: 22 }}>The ones we actually mean</h2>
          <ul>{REAL.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>
        <Link href="/#calendar" className="btn" style={{ alignSelf: 'flex-start' }}>I accept. Show me the calendar</Link>
      </main>
    </>
  );
}
