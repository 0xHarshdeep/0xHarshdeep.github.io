import {
  ArrowUpRight,
  Award,
  Briefcase,
  Copy,
  Download,
  FileText,
  FolderGit2,
  Home,
  Mail,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { PROJECTS, RESUME_FEATURED, RESUME_OTHER } from "@/data/content";
import { copyText } from "@/lib/utils";

function download(href: string, title: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = href.split("/").pop() ?? "";
  document.body.appendChild(link);
  link.click();
  link.remove();
  toast.success(`Downloading ${title} resume`);
}

function go(href: string) {
  if (href.startsWith("#")) {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  } else {
    window.location.href = href;
  }
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  function run(action: () => void) {
    onOpenChange(false);
    window.setTimeout(action, 60);
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Jump to a section, project, resume…" />
      <CommandList>
        <CommandEmpty>No matches. Try “resume”, “sigma”, or “email”.</CommandEmpty>

        <CommandGroup heading="Navigate">
          <CommandItem value="top home hero" onSelect={() => run(() => go("#top"))}>
            <Home /> Top of page
          </CommandItem>
          <CommandItem value="work projects case studies" onSelect={() => run(() => go("#work"))}>
            <Briefcase /> Selected work
          </CommandItem>
          <CommandItem value="demo detection as code sigma pipeline" onSelect={() => run(() => go("#demo"))}>
            <Shield /> Detection-as-code flow
          </CommandItem>
          <CommandItem value="about toolkit education skills" onSelect={() => run(() => go("#about"))}>
            <FileText /> About & toolkit
          </CommandItem>
          <CommandItem value="resumes cv pdf download" onSelect={() => run(() => go("#resumes"))}>
            <Download /> Resumes
          </CommandItem>
          <CommandItem value="certificates nptel ethical hacking dsa ctf" onSelect={() => run(() => go("/certificates/"))}>
            <Award /> Certificates
            <CommandShortcut>/certificates</CommandShortcut>
          </CommandItem>
          <CommandItem value="contact email hire" onSelect={() => run(() => go("#contact"))}>
            <Mail /> Contact
          </CommandItem>
          <CommandItem value="writing blog posts" onSelect={() => run(() => go("/blog/"))}>
            <ArrowUpRight /> Writing / blog
            <CommandShortcut>/blog</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="Projects">
          {PROJECTS.map((project) => (
            <CommandItem
              key={project.id}
              value={`${project.title} ${project.tags.join(" ")} ${project.id}`}
              onSelect={() => run(() => go(project.href))}
            >
              <FolderGit2 /> {project.title.split(" — ")[0]}
              <CommandShortcut>case study</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Resumes">
          {[...RESUME_FEATURED, ...RESUME_OTHER].map((resume) => (
            <CommandItem
              key={resume.href}
              value={`resume cv ${resume.title} ${resume.href}`}
              onSelect={() => run(() => download(resume.href, resume.title))}
            >
              <FileText /> {resume.title}
              <CommandShortcut>PDF</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Actions">
          <CommandItem
            value="copy email harshdeep@harshdeep.me clipboard"
            onSelect={() =>
              run(async () => {
                const ok = await copyText("harshdeep@harshdeep.me");
                if (ok) toast.success("Email copied", { description: "harshdeep@harshdeep.me" });
                else toast.error("Copy failed — select the address manually");
              })
            }
          >
            <Copy /> Copy email address
            <CommandShortcut>harshdeep@harshdeep.me</CommandShortcut>
          </CommandItem>
          <CommandItem
            value="github source 0xharshdeep"
            onSelect={() => run(() => window.open("https://github.com/0xHarshdeep", "_blank", "noopener"))}
          >
            <ArrowUpRight /> GitHub — 0xHarshdeep
          </CommandItem>
          <CommandItem
            value="linkedin harshdeep00"
            onSelect={() =>
              run(() => window.open("https://linkedin.com/in/harshdeep00", "_blank", "noopener"))
            }
          >
            <ArrowUpRight /> LinkedIn — harshdeep00
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
