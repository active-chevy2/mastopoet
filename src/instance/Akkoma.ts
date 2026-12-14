import { Post } from "../components/PostItem";
import BaseInstance from "./BaseInstance";
import { fetchMastodonApiPost } from "./mastodonParser";

// Using Akkoma Mastodon Compatible API
export default class AkkomaInstance extends BaseInstance {
  public async execute(): Promise<Post> {
    return fetchMastodonApiPost(this.url, this.postId);
  }
}
