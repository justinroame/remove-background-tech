import BackgroundExample from "@/components/BackgroundExample";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackgroundGuide, backgroundPageMetadata } from "@/components/BackgroundGuide";
import { backgroundPageNames, backgroundTopicSlugs, backgroundTopics, type BackgroundTopicSlug } from "@/lib/backgroundTopics";

export const dynamicParams = false;

export function generateStaticParams() {
  return backgroundTopicSlugs.map(tool => ({ tool }));
}

function getTopic(tool: string) {
  if (!Object.prototype.hasOwnProperty.call(backgroundTopics, tool)) notFound();
  return backgroundTopics[tool as BackgroundTopicSlug];
}

export async function generateMetadata({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  const page = getTopic(tool);
  return backgroundPageMetadata(`/${tool}`, page.title, page.description, "website");
}

export default async function BackgroundToolPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  const page = getTopic(tool);
  return (
    <BackgroundGuide title={page.title} intro={page.description} uploadLabel={page.upload}>
      {tool === "white-background-remover" && (
        <BackgroundExample image="crustpunks-studded-bracelet" label="CrustPunks bracelet before and after removing white"
          before="Black CrustPunks pyramid-stud bracelet product image on a pale background"
          after="Black studded bracelet cutout over a checkerboard with the backdrop removed"
          note="The pale backdrop behind this CrustPunks bracelet was removed. The light reflections on the pyramid studs stayed in the product image." />
      )}
      {page.sections.map(section => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {"steps" in section ? (
            <ol>{section.steps.map(step => <li key={step}>{step}</li>)}</ol>
          ) : (
            <div className="space-y-3">{section.paragraphs.map(text => <p key={text}>{text}</p>)}</div>
          )}
        </section>
      ))}
      <section>
        <h2>Related tools and guides</h2>
        <ul>
          {page.related.map(path => (
            <li key={path}>
              <Link href={path}>{backgroundPageNames[path] ?? getTopic(path.slice(1)).title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </BackgroundGuide>
  );
}
