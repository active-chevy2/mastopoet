import { Post } from "../components/PostItem";
import BaseInstance from "./BaseInstance";
import { fetchMastodonApiPost } from "./mastodonParser";

export default class MastodonInstance extends BaseInstance {
  public async execute(): Promise<Post> {
    return fetchMastodonApiPost(this.url, this.postId);
  }
}
