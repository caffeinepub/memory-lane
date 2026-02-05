import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import List "mo:core/List";
import ExternalBlob "blob-storage/Storage";
import Time "mo:core/Time";

module {
  // Types used in the original actor
  type Author = Principal;

  public type Comment = {
    author : Author;
    text : Text;
    timestamp : Time.Time;
  };

  public type Reaction = {
    user : Author;
    emoji : Text;
  };

  public type SupportiveResponse = {
    message : Text;
    timestamp : Time.Time;
  };

  public type Post = {
    id : Nat;
    title : Text;
    story : Text;
    image : ?ExternalBlob.ExternalBlob;
    timestamp : Time.Time;
    author : Author;
    comments : List.List<Comment>;
    reactions : List.List<Reaction>;
    lastActivity : Time.Time;
    supportiveResponse : ?SupportiveResponse;
  };

  type FounderCertificate = {
    name : Text;
    role : Text;
    mission : Text;
    certificateTitle : Text;
    description : Text;
    dateIssued : Text;
    signature : Text;
  };

  public type OldActor = {
    nextPostId : Nat;
    posts : Map.Map<Nat, Post>;
    foundersCertificate : ?FounderCertificate;
    totalUsers : Nat;
  };

  public type NewActor = {
    nextPostId : Nat;
    posts : Map.Map<Nat, Post>;
    foundersCertificate : ?FounderCertificate;
    totalUsers : Nat;
  };

  // Migration function for mapping actual state, which is actors
  public func run(old : OldActor) : NewActor {
    let newFounderCertificate : ?FounderCertificate = switch (old.foundersCertificate) {
      case (null) { null };
      case (?_) {
        ?{
          name = "Shivansh Kumar";
          role = "Founder";
          mission = "Dedicated to helping people share emotions, preserve memories, and find comfort through community support and understanding.";
          certificateTitle = "Founder";
          description = "The vision behind Memory Lane God: A community-first platform for sharing emotions, expressing memories, and collective healing. By enabling personal storytelling and supportive engagement, the app creates a safe, nurturing space for emotional well-being. Shivansh Kumar's mission is to ensure every voice is heard, every memory preserved, and every journey supported.";
          dateIssued = "2024-04-19";
          signature = "Shivansh Kumar";
        };
      };
    };

    {
      nextPostId = old.nextPostId;
      posts = old.posts;
      foundersCertificate = newFounderCertificate;
      totalUsers = old.totalUsers;
    };
  };
};
