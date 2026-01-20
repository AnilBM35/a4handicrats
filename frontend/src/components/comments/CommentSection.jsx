import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, ThumbsUp, Reply, Edit2, Trash2, Send, X, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../api/apiService';
import { toast } from 'react-toastify';
import Button from '../ui/Button';
import imagePathService from '../../services/imageLocation/imagePath';

const CommentSection = ({ productId }) => {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyTexts, setReplyTexts] = useState({}); // Changed to object to store per comment
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    fetchComments();
  }, [productId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await apiService.getCommentsByProduct(productId, user?.id);
      if (response.status === 'success') {
        setComments(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!isAuthenticated) {
      toast.info('Please login to comment');
      return;
    }
    if (!newComment.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    try {
      const response = await apiService.addComment({
        productId,
        userId: user.id,
        content: newComment,
        parentCommentId: null
      });
      if (response.status === 'success') {
        await fetchComments();
        setNewComment('');
        toast.success('Comment added successfully');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  const handleAddReply = async (parentCommentId, replyInputRef) => {
    const replyText = replyInputRef.current?.value || '';
    if (!replyText.trim()) {
      toast.error('Reply cannot be empty');
      return;
    }

    try {
      const response = await apiService.addComment({
        productId,
        userId: user.id,
        content: replyText,
        parentCommentId
      });
      if (response.status === 'success') {
        await fetchComments();
        setReplyingTo(null);
        toast.success('Reply added successfully');
      }
    } catch (error) {
      console.error('Error adding reply:', error);
      toast.error('Failed to add reply');
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editText.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    try {
      const response = await apiService.updateComment(commentId, {
        userId: user.id,
        content: editText
      });
      if (response.status === 'success') {
        await fetchComments();
        setEditingComment(null);
        setEditText('');
        toast.success('Comment updated successfully');
      }
    } catch (error) {
      console.error('Error updating comment:', error);
      toast.error('Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      await apiService.deleteComment(commentId, user.id, user.role === 'CHEF');
      await fetchComments();
      toast.success('Comment deleted successfully');
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error('Failed to delete comment');
    }
  };

  const handleToggleLike = async (commentId) => {
    if (!isAuthenticated) {
      toast.info('Please login to like comments');
      return;
    }

    try {
      await apiService.toggleCommentLike(commentId, user.id);
      await fetchComments();
    } catch (error) {
      console.error('Error toggling like:', error);
      toast.error('Failed to update like');
    }
  };

  const CommentItem = ({ comment, isReply = false }) => {
    const isAuthor = user?.id === comment.userId;
    const isAdmin = user?.role === 'CHEF';
    const canEdit = isAuthor;
    const canDelete = isAuthor || isAdmin;
    const replyInputRef = useRef(null);

    return (
      <div className={`${isReply ? 'ml-12' : ''} mb-4`}>
        <div className="bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-200 transition-colors">
          {/* Comment Header */}
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center overflow-hidden">
                {comment.userProfilePicture ? (
                  <img
                    src={imagePathService.getImageUrl(comment.userProfilePicture)}
                    alt={comment.username}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <span className={`text-white font-semibold ${comment.userProfilePicture ? 'hidden' : ''}`}>
                  {comment.username?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div className="font-semibold text-gray-900">{comment.username}</div>
                <div className="text-xs text-gray-500">
                  {new Date(comment.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
            {(canEdit || canDelete) && (
              <div className="flex items-center space-x-2">
                {canEdit && editingComment !== comment.id && (
                  <button
                    onClick={() => {
                      setEditingComment(comment.id);
                      setEditText(comment.content);
                    }}
                    className="text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {canDelete && (
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Comment Content */}
          {editingComment === comment.id ? (
            <div className="space-y-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="3"
                dir="ltr"
                style={{ direction: 'ltr', textAlign: 'left' }}
              />
              <div className="flex space-x-2">
                <Button size="sm" onClick={() => handleEditComment(comment.id)}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingComment(null);
                    setEditText('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-gray-700 mb-3">{comment.content}</p>
          )}

          {/* Comment Actions */}
          <div className="flex items-center space-x-4 text-sm">
            <button
              onClick={() => handleToggleLike(comment.id)}
              className={`flex items-center space-x-1 transition-colors ${comment.isLikedByCurrentUser
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-blue-600'
                }`}
            >
              <ThumbsUp
                className={`w-4 h-4 ${comment.isLikedByCurrentUser ? 'fill-blue-600' : ''}`}
              />
              <span>{comment.likeCount || 0}</span>
            </button>
            {isAuthenticated && (
              <button
                onClick={() => setReplyingTo(comment.id)}
                className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors"
              >
                <Reply className="w-4 h-4" />
                <span>Reply</span>
              </button>
            )}
          </div>

          {/* Reply Form */}
          {replyingTo === comment.id && (
            <div className="mt-4 ml-12 space-y-2">
              <textarea
                ref={replyInputRef}
                defaultValue=""
                placeholder="Write a reply..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="2"
                dir="ltr"
                style={{ direction: 'ltr', textAlign: 'left' }}
                autoFocus
              />
              <div className="flex space-x-2">
                <Button size="sm" onClick={() => handleAddReply(comment.id, replyInputRef)}>
                  <Send className="w-4 h-4 mr-1" />
                  Reply
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setReplyingTo(null);
                  }}
                >
                  <X className="w-4 h-4 mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} isReply={true} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-gray-50 rounded-2xl p-6 mt-8">
      <div className="flex items-center space-x-2 mb-6">
        <MessageCircle className="w-6 h-6 text-blue-600" />
        <h3 className="text-2xl font-bold text-gray-900">
          Comments ({comments.length})
        </h3>
      </div>

      {/* Add Comment Form */}
      {isAuthenticated ? (
        <div className="mb-6 flex space-x-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
            {user?.profilePicture ? (
              <img
                src={imagePathService.getImageUrl(user.profilePicture)}
                alt={user?.username}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white font-bold">
                {user?.username ? user.username.charAt(0).toUpperCase() : <User className="w-5 h-5 text-white" />}
              </span>
            )}
          </div>
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
              dir="ltr"
              style={{ direction: 'ltr', textAlign: 'left' }}
            />
            <div className="mt-2 text-right">
              <Button onClick={handleAddComment}>
                <Send className="w-4 h-4 mr-2" />
                Post Comment
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
          <p className="text-blue-700">Please login to leave a comment</p>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading comments...</p>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8">
          <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-600">No comments yet. Be the first to comment!</p>
        </div>
      ) : (
        <div>
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentSection;
